import { NextFunction, Request, Response } from "express";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import { StatusCodes } from "http-status-codes";
import Lesson, { type ILessonDocument } from "../models/Lesson.js";
import Path from "../models/Path.js";
import { lessonForViewer } from "../lib/sanitizeLesson.js";
import { assertLessonAccessible, floorInfo } from "../lib/lessonAccess.js";
import { gradeQuiz } from "../lib/gradeQuiz.js";
import { getEnrolledProfile, recordLessonCompletion } from "../lib/lessonCompletion.js";
import type { SubmitQuizInput } from "../validation/lesson.js";

// Shared by both single-lesson GETs: lock check for students, then the
// viewer-appropriate lesson (answer keys only for instructors) plus its floor.
async function sendLesson(req: Request, res: Response, lesson: ILessonDocument) {
  await assertLessonAccessible(req.user, lesson); // throws 403 LESSON_LOCKED
  const path = await Path.findById(lesson.pathId).select("floors");
  const viewed = lessonForViewer(lesson, req.user);
  const body = viewed instanceof Lesson ? viewed.toObject() : viewed;
  successResponse(
    res,
    { ...body, floor: floorInfo(path, lesson) },
    "Lesson retrieved successfully",
    StatusCodes.OK
  );
}

export async function getLessonByIdOnly(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params as { id: string };

    const lesson = await Lesson.findOne({
      _id: id,
      academyId: req.user?.academyId,
    });

    if (!lesson) {
      errorResponse(res, "Lesson not found", StatusCodes.NOT_FOUND);
      return;
    }

    await sendLesson(req, res, lesson);
  } catch (error) {
    next(error);
  }
}

export async function getLessonById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { pathId, floorId, id } = req.params as {
      pathId: string;
      floorId: string;
      id: string;
    };

    const lesson = await Lesson.findOne({
      _id: id,
      academyId: req.user?.academyId,
      pathId,
      floorId,
    });

    if (!lesson) {
      errorResponse(res, "Lesson not found", StatusCodes.NOT_FOUND);
      return;
    }

    await sendLesson(req, res, lesson);
  } catch (error) {
    next(error);
  }
}

export async function submitQuiz(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (req.user?.role !== "student") {
      errorResponse(res, "Only students can submit checkpoints", StatusCodes.FORBIDDEN);
      return;
    }

    const userId = req.user._id;
    const { id } = req.params as { id: string };
    const { answers } = req.body as SubmitQuizInput;

    const lesson = await Lesson.findOne({ _id: id, academyId: req.user.academyId });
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

    if (lesson.type !== "quiz" || !lesson.quiz || lesson.quiz.questions.length === 0) {
      errorResponse(res, "This lesson has no checkpoint to submit", StatusCodes.BAD_REQUEST);
      return;
    }

    // The server grades — a client-reported score is never accepted.
    const graded = gradeQuiz(lesson.quiz, answers);
    if (!graded.ok) {
      errorResponse(res, graded.error, StatusCodes.BAD_REQUEST);
      return;
    }

    const result = await recordLessonCompletion({
      userId,
      lesson,
      profile: enrollment.profile,
      score: graded.score,
      hintsUsed: 0,
    });
    if (!result) {
      errorResponse(res, "Student profile not found", StatusCodes.NOT_FOUND);
      return;
    }

    successResponse(
      res,
      {
        score: graded.score,
        bestScore: result.bestScore,
        xpAwarded: result.xpAwarded,
        results: graded.results,
        progress: result.progress,
        totalXp: result.totalXp,
        rankUp: result.rankUp,
        alreadyCompleted: result.alreadyCompleted,
      },
      "Checkpoint submitted",
      StatusCodes.OK
    );
  } catch (error) {
    next(error);
  }
}
