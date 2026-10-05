import { NextFunction, Request, Response } from "express";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import { StatusCodes } from "http-status-codes";
import Lesson from "../models/Lesson.js";
import { ANSWER_KEY_FIELDS, lessonForViewer } from "../lib/sanitizeLesson.js";
import { gradeQuiz } from "../lib/gradeQuiz.js";
import { getEnrolledProfile, recordLessonCompletion } from "../lib/lessonCompletion.js";
import type { SubmitQuizInput } from "../validation/lesson.js";

export async function getLessonsByfloor(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { pathId, floor } = req.params as { pathId: string; floor: string };
    const floorNum = parseInt(floor);

    if (isNaN(floorNum) || floorNum < 0) {
      errorResponse(res, "Invalid floor number", StatusCodes.BAD_REQUEST);
      return;
    }

    const lessons = await Lesson.find({
      academyId: req.user?.academyId,
      pathId,
      floor: floorNum,
    })
      // The list only needs metadata — never send answer keys or rubrics.
      .select(ANSWER_KEY_FIELDS)
      .sort({ order: 1 });

    successResponse(res, lessons, "Lessons retrieved successfully", StatusCodes.OK);
  } catch (error) {
    next(error);
  }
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

    successResponse(res, lessonForViewer(lesson, req.user), "Lesson retrieved successfully", StatusCodes.OK);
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
    const { pathId, floor, id } = req.params as {
      pathId: string;
      floor: string;
      id: string;
    };

    const lesson = await Lesson.findOne({
      _id: id,
      academyId: req.user?.academyId,
      pathId,
      floor: parseInt(floor),
    });

    if (!lesson) {
      errorResponse(res, "Lesson not found", StatusCodes.NOT_FOUND);
      return;
    }

    successResponse(res, lessonForViewer(lesson, req.user), "Lesson retrieved successfully", StatusCodes.OK);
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
