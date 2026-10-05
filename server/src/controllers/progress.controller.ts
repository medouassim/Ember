import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import Lesson from "../models/Lesson.js";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import Progress from "../models/Progress.js";
import { getEnrolledProfile, recordLessonCompletion } from "../lib/lessonCompletion.js";
import { ANSWER_KEY_FIELDS } from "../lib/sanitizeLesson.js";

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
    // Metadata only — no answer keys or rubrics leave here.
    const lessons = await Lesson.find({ pathId, academyId: req.user?.academyId })
      .select(ANSWER_KEY_FIELDS)
      .sort({floor: 1, order: 1})
    const lessonIds = lessons.map(lesson => lesson._id)
    const progressRecords = await Progress.find({ userId, lessonId: { $in: lessonIds } });
    const progressMap = new Map(
        progressRecords.map(p => [p.lessonId.toString(), p])
        );
     
    const floorMap = new Map<number, object[]>();
    for (const lesson of lessons) {
      const floor = lesson.floor;
      if (!floorMap.has(floor)) floorMap.set(floor, []);
      
      const progress = progressMap.get(lesson._id.toString());
      
      floorMap.get(floor)!.push({
        lesson,
        completed: progress?.completed || false,
        score: progress?.score || 0,
        attempts: progress?.attempts || 0,
        needsReview: progress?.needsReview || false,
      });
    }

     const floors = Array.from(floorMap.entries()).map(([floor, lessons]) => {
      const totalLessons = lessons.length;
      const completedLessons = lessons.filter(
        (l: any) => l.completed
      ).length;

      return {
        floor,
        totalLessons,
        completedLessons,
        completed: completedLessons === totalLessons,
        lessons,
      };
    });
    
    successResponse(res, { pathId, floors }, "Path progress retrieved");
}
  catch (error) {
    next(error);
  }
}