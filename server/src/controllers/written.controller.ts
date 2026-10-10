import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import type { Types } from "mongoose";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import { logger } from "../config/logger.js";
import Lesson from "../models/Lesson.js";
import WrittenSubmission, { IWrittenSubmissionDocument } from "../models/WrittenSubmission.js";
import AiUsage from "../models/AiUsage.js";
import { getEnrolledProfile, recordLessonCompletion } from "../lib/lessonCompletion.js";
import { EVAL_DEADLINE_MS, evaluateWritten, type ModelCallUsage } from "../lib/evaluateWritten.js";
import { scoreWritten } from "../lib/writtenScoring.js";
import { reconcileWrittenCompletion } from "../lib/writtenCompletion.js";
import { assertLessonAccessible } from "../lib/lessonAccess.js";
import type { SubmitWrittenInput } from "../validation/lesson.js";

// A pending claim older than this is treated as a crashed attempt and may be
// taken over. It must stay above EVAL_DEADLINE_MS (60s) so a live evaluation
// is never mistaken for a crashed one. The final write is still conditional
// on holding the claim, as a second line of defence.
const STALE_CLAIM_MS = 3 * 60 * 1000;
if (STALE_CLAIM_MS <= EVAL_DEADLINE_MS) {
  throw new Error("STALE_CLAIM_MS must be greater than EVAL_DEADLINE_MS");
}

function isDuplicateKeyError(err: unknown): boolean {
  return typeof err === "object" && err !== null && (err as { code?: unknown }).code === 11000;
}

/**
 * Atomically claims the student's single scored attempt by inserting the
 * pending submission (unique on { userId, lessonId }). Returns null when an
 * evaluated or still-running submission already exists.
 */
async function claimAttempt(doc: {
  userId: Types.ObjectId;
  academyId: Types.ObjectId;
  lessonId: Types.ObjectId;
  answers: { questionId: string; text: string }[];
}): Promise<IWrittenSubmissionDocument | null> {
  try {
    return await WrittenSubmission.create({ ...doc, status: "pending" });
  } catch (err) {
    if (!isDuplicateKeyError(err)) throw err;
  }

  // Only a stale pending claim may be replaced. Delete-then-insert keeps it
  // race-safe: of two concurrent takeovers, one insert wins on the index.
  const { deletedCount } = await WrittenSubmission.deleteOne({
    userId: doc.userId,
    lessonId: doc.lessonId,
    status: "pending",
    createdAt: { $lt: new Date(Date.now() - STALE_CLAIM_MS) },
  });
  if (deletedCount === 0) return null;

  try {
    return await WrittenSubmission.create({ ...doc, status: "pending" });
  } catch (err) {
    if (isDuplicateKeyError(err)) return null;
    throw err;
  }
}

// Shared by submit and result — per-question review incl. reference answers.
// Built from the submission's own snapshots, not the lesson's current
// questions, so instructor edits after grading don't rewrite the review.
function buildReview(submission: IWrittenSubmissionDocument) {
  const answersById = new Map(submission.answers.map((a) => [a.questionId.toString(), a.text]));

  return submission.results.map((result) => {
    const id = result.questionId.toString();
    return {
      questionId: id,
      prompt: result.prompt,
      answer: answersById.get(id) ?? "",
      score: result.score,
      keyPoints: result.keyPoints,
      feedback: result.feedback,
      referenceAnswer: result.referenceAnswer ?? null,
    };
  });
}

export async function submitWritten(req: Request, res: Response, next: NextFunction) {
  try {
    if (req.user?.role !== "student") {
      errorResponse(res, "Only students can submit written answers", StatusCodes.FORBIDDEN);
      return;
    }

    const userId = req.user._id;
    const academyId = req.user.academyId;
    const { id } = req.params as { id: string };
    const { answers } = req.body as SubmitWrittenInput;

    const lesson = await Lesson.findOne({ _id: id, academyId });
    if (!lesson) {
      errorResponse(res, "Lesson not found", StatusCodes.NOT_FOUND);
      return;
    }

    const enrollment = await getEnrolledProfile(userId, lesson);
    if (!enrollment.ok) {
      errorResponse(res, enrollment.message, enrollment.status);
      return;
    }

    await assertLessonAccessible(req.user, lesson); // throws 403 LESSON_LOCKED

    const questions = lesson.written?.questions ?? [];
    if (lesson.type !== "written" || questions.length === 0) {
      errorResponse(res, "This lesson has no written questions to submit", StatusCodes.BAD_REQUEST);
      return;
    }

    // Every question answered exactly once, nothing unknown.
    const questionIds = new Set(questions.map((q) => q._id.toString()));
    const seen = new Set<string>();
    for (const answer of answers) {
      if (!questionIds.has(answer.questionId)) {
        errorResponse(res, `Unknown question ID: ${answer.questionId}`, StatusCodes.BAD_REQUEST);
        return;
      }
      if (seen.has(answer.questionId)) {
        errorResponse(res, `Question answered more than once: ${answer.questionId}`, StatusCodes.BAD_REQUEST);
        return;
      }
      seen.add(answer.questionId);
    }
    if (seen.size !== questionIds.size) {
      errorResponse(res, "Answer every question before submitting", StatusCodes.BAD_REQUEST);
      return;
    }

    const claim = await claimAttempt({ userId, academyId, lessonId: lesson._id, answers });
    if (!claim) {
      // Still one attempt only — but if that attempt was graded and its
      // completion never landed, pay it out now.
      const existing = await WrittenSubmission.findOne({ userId, lessonId: lesson._id, status: "evaluated" });
      if (existing) await reconcileWrittenCompletion(existing);
      errorResponse(res, "You've already submitted this lesson", StatusCodes.CONFLICT);
      return;
    }

    const answerById = new Map(answers.map((a) => [a.questionId, a.text]));
    const recordUsage = async (usage: ModelCallUsage) => {
      try {
        await AiUsage.create({
          academyId,
          userId,
          lessonId: lesson._id,
          kind: "written_eval",
          aiModel: usage.model,
          promptTokens: usage.promptTokens,
          completionTokens: usage.completionTokens,
        });
      } catch (err) {
        // Metering must never break grading.
        logger.error("Failed to record AI usage", { lessonId: lesson.id, error: String(err) });
      }
    };

    let evaluation: Awaited<ReturnType<typeof evaluateWritten>>;
    try {
      evaluation = await evaluateWritten({
        lessonId: lesson.id,
        questions: questions.map((q) => ({
          questionId: q._id.toString(),
          prompt: q.prompt,
          keyPoints: q.keyPoints,
          answer: answerById.get(q._id.toString()) ?? "",
        })),
        onModelCall: recordUsage,
      });
    } catch (err) {
      // Release the claim so the student can try again; never score partially.
      await WrittenSubmission.deleteOne({ _id: claim._id, status: "pending" });
      logger.error("Written evaluation failed", {
        lessonId: lesson.id,
        userId: userId.toString(),
        questionId: (err as { questionId?: string }).questionId,
        error: err instanceof Error ? err.message : String(err),
        cause: String((err as { cause?: unknown }).cause ?? ""),
      });
      errorResponse(
        res,
        "We couldn't grade your answers right now. Nothing was saved — please try again.",
        StatusCodes.BAD_GATEWAY
      );
      return;
    }

    const { score, questionScores } = scoreWritten(evaluation.results);
    const results = evaluation.results.map((r, i) => ({
      ...r,
      prompt: questions[i].prompt,
      referenceAnswer: questions[i].referenceAnswer,
      score: Math.round(questionScores[i] * 100) / 100,
    }));

    // Conditional on still holding the claim: if a slow evaluation's claim
    // was taken over as stale, this attempt must not be the one that counts.
    const evaluated = await WrittenSubmission.findOneAndUpdate(
      { _id: claim._id, status: "pending" },
      { $set: { status: "evaluated", results, score, aiModel: evaluation.model } },
      { returnDocument: "after" }
    );
    if (!evaluated) {
      errorResponse(res, "You've already submitted this lesson", StatusCodes.CONFLICT);
      return;
    }

    const completion = await recordLessonCompletion({
      userId,
      lesson,
      profile: enrollment.profile,
      score,
      hintsUsed: 0,
    });
    if (!completion) {
      errorResponse(res, "Student profile not found", StatusCodes.NOT_FOUND);
      return;
    }

    successResponse(
      res,
      {
        score,
        xpAwarded: completion.xpAwarded,
        totalXp: completion.totalXp,
        rankUp: completion.rankUp,
        alreadyCompleted: completion.alreadyCompleted,
        results: buildReview(evaluated),
      },
      "Written answers evaluated",
      StatusCodes.OK
    );
  } catch (error) {
    next(error);
  }
}

export async function getWrittenResult(req: Request, res: Response, next: NextFunction) {
  try {
    if (req.user?.role !== "student") {
      errorResponse(res, "Only students have written results", StatusCodes.FORBIDDEN);
      return;
    }

    const { id } = req.params as { id: string };
    const lesson = await Lesson.findOne({ _id: id, academyId: req.user.academyId });
    if (!lesson || lesson.type !== "written") {
      errorResponse(res, "Lesson not found", StatusCodes.NOT_FOUND);
      return;
    }

    const submission = await WrittenSubmission.findOne({
      userId: req.user._id,
      lessonId: lesson._id,
      status: "evaluated",
    });
    if (!submission) {
      // Locked beats "nothing here yet". A student with an evaluated
      // submission skips the check: they took it while it was open, and a
      // lesson inserted before it later must not hide their result (or block
      // the completion repair below).
      await assertLessonAccessible(req.user, lesson); // throws 403 LESSON_LOCKED
      errorResponse(res, "No evaluated submission for this lesson", StatusCodes.NOT_FOUND);
      return;
    }

    // Opening the result is the natural moment to heal a missed completion.
    const repair = await reconcileWrittenCompletion(submission);

    successResponse(
      res,
      {
        score: submission.score,
        submittedAt: submission.createdAt,
        results: buildReview(submission),
        // Lets the client refresh XP when a missed completion was just paid.
        completionRepaired: repair.repaired,
        xpAwarded: repair.xpAwarded,
      },
      "Written result retrieved",
      StatusCodes.OK
    );
  } catch (error) {
    next(error);
  }
}
