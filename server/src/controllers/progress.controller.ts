import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import Lesson from "../models/Lesson.js";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import Progress from "../models/Progress.js";
import { getEnrolledProfile, recordLessonCompletion } from "../lib/lessonCompletion.js";
import { ANSWER_KEY_FIELDS } from "../lib/sanitizeLesson.js";
import { assertLessonAccessible } from "../lib/lessonAccess.js";
import { computePathState } from "../lib/pathState.js";
import Path from "../models/Path.js";

export async function completeLesson(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const userId = req.user!._id
        const { lessonId, hintsUsed } = req.body

        // find the lesson
        const lesson = await Lesson.findById(lessonId)
        if(!lesson) {
            errorResponse(res, "Lesson not found", StatusCodes.NOT_FOUND)
            return
        }

        const enrollment = await getEnrolledProfile(userId, lesson)
        if (!enrollment.ok) {
            errorResponse(res, enrollment.message, enrollment.status)
            return
        }

        await assertLessonAccessible(req.user, lesson) // throws 403 LESSON_LOCKED

        // Real quizzes are graded server-side via POST /lessons/:id/quiz/submit.
        if (lesson.type === "quiz" && (lesson.quiz?.questions.length ?? 0) > 0) {
            errorResponse(res, "Submit the checkpoint instead", StatusCodes.BAD_REQUEST)
            return
        }

        // Written lessons are only ever completed by an AI-evaluated
        // submission via POST /lessons/:id/written/submit.
        if (lesson.type === "written") {
            errorResponse(res, "Submit your written answers instead", StatusCodes.BAD_REQUEST)
            return
        }

        // Theory, legacy question-less quizzes and legacy challenges have
        // nothing to grade (challenge test cases are never executed), so the
        // score is fixed server-side. A client-sent `score` is never read.
        const finalScore = 100

        const result = await recordLessonCompletion({
            userId,
            lesson,
            profile: enrollment.profile,
            score: finalScore,
            hintsUsed: hintsUsed || 0,
        })
        if (!result) {
            errorResponse(res, "Student profile not found", StatusCodes.NOT_FOUND)
            return
        }

        const { progress, xpAwarded, totalXp, rankUp, alreadyCompleted } = result
        successResponse(
            res,
            { progress, xpAwarded, totalXp, rankUp, alreadyCompleted },
            alreadyCompleted
                ? "Lesson already completed — no additional XP awarded"
                : "Lesson completed successfully",
            StatusCodes.OK
        );
    }
    catch (error) {
        next(error)
    }
}

export async function getRefreshers(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user?._id;

    const refreshers = await Progress.find({
      userId,
      needsReview: true,
      reviewAt: { $lte: new Date() },
    })
      // Metadata only — no answer keys or rubrics leave here.
      .populate("lessonId", ANSWER_KEY_FIELDS)
      .limit(10)
      .sort({ reviewAt: 1 });

    successResponse(res, refreshers, "Refreshers retrieved");
  } catch (error) {
    next(error);
  }
}

export async function getPathProgress(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user?._id;
    const { pathId } = req.params as { pathId: string };

    const path = await Path.findOne({ _id: pathId, academyId: req.user?.academyId }).select(
      "floors unlockThreshold"
    );
    if (!path) {
      errorResponse(res, "Path not found", StatusCodes.NOT_FOUND);
      return;
    }

    // Explicit metadata-only projection — no answer keys or rubrics.
    const lessons = await Lesson.find({ pathId: path._id })
      .select("_id title type xpReward floorId order createdAt")
      .lean();
    const completed = await Progress.find({
      userId,
      lessonId: { $in: lessons.map((l) => l._id) },
      completed: true,
    })
      .select("lessonId")
      .lean();

    // Same rules the server enforces on lesson routes (assertLessonAccessible).
    const state = computePathState({
      floors: path.floors,
      lessons,
      completedLessonIds: completed.map((p) => p.lessonId),
      unlockThreshold: path.unlockThreshold,
    });

    const lessonById = new Map(lessons.map((l) => [l._id.toString(), l]));
    const floors = path.floors.map((floor, index) => {
      const floorState = state.floors[index];
      return {
        _id: floor._id,
        name: floor.name,
        description: floor.description ?? null,
        state: floorState.state,
        completedCount: floorState.completedCount,
        total: floorState.total,
        lessons: floorState.lessonIds.map((id) => {
          const lesson = lessonById.get(id)!;
          const lessonState = state.lessons.get(id)!;
          return {
            _id: lesson._id,
            title: lesson.title,
            type: lesson.type,
            xpReward: lesson.xpReward,
            completed: lessonState.completed,
            locked: lessonState.locked,
          };
        }),
      };
    });

    successResponse(
      res,
      { pathId, unlockThreshold: path.unlockThreshold, nextLessonId: state.nextLessonId, floors },
      "Path progress retrieved"
    );
  } catch (error) {
    next(error);
  }
}
