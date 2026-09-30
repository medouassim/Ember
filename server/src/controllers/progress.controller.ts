import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import Lesson from "../models/Lesson.js";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import Progress from "../models/Progress.js";
import StudentProfile from "../models/StudentProfile.js";

function getReviewInterval(
  score: number,
  attempts: number,
  hintsUsed: number
): number {
  let interval = 0;
  if (score >= 90) interval = 7;
  else if (score >= 70) interval = 5;
  else if (score >= 50) interval = 3;
  else interval = 1;

  interval -= hintsUsed * 0.5;
  interval -= (attempts - 1);

  return Math.max(1, Math.round(interval));
}


export async function completeLesson(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const userId = req.user?._id
        const { lessonId, score, hintsUsed } = req.body
        //validate input
        if(!lessonId!) {
            errorResponse(res, "lessonId is required", StatusCodes.BAD_REQUEST)
            return;
        }

        // find the lesson
        const lesson = await Lesson.findById(lessonId)
        if(!lesson) {
            errorResponse(res, "Lesson not found", StatusCodes.NOT_FOUND)
            return
        }

        const profile = await StudentProfile.findOne({ userId })
        if(!profile) {
            errorResponse(res, "Student profile not found", StatusCodes.NOT_FOUND)
            return;
        }

        // Students may only complete lessons on paths they've actually joined.
        // This also keeps lessons from other academies out of reach, since
        // enrolledPaths only ever holds paths from the student's own academy.
        const isEnrolled = profile.enrolledPaths.some(
            (enrolledPathId) => enrolledPathId.toString() === lesson.pathId.toString()
        );
        if (!isEnrolled) {
            errorResponse(
                res,
                "You must be enrolled in this path to complete lessons in it",
                StatusCodes.FORBIDDEN
            )
            return;
        }

        // calculate attempts
        const existingProgress = await Progress.findOne({ userId, lessonId });
        const attempts = existingProgress ? existingProgress.attempts + 1 : 1;
        // Replaying a finished lesson is a review, not a new completion.
        const alreadyCompleted = existingProgress?.completed === true;

        // KNOWN GAP: for quiz/challenge, `score` is whatever the client sends —
        // there is nothing to validate it against yet (no quiz answer model, and
        // challenge test cases are never executed). Theory is forced to 100 below,
        // so it's unaffected. Revisit once the real quiz/challenge scoring systems
        // exist; until then a student can self-report any score on those types.
        const finalScore = lesson.type === "theory" ? 100 : score

        // Check review need 

        const isPerfect = finalScore === 100 && attempts === 1 && (hintsUsed || 0) === 0;
        const needsReview = lesson.type !== "theory" && !isPerfect;

        const reviewAt = needsReview
        ? (() => {
            const date = new Date();
            date.setDate(date.getDate() + getReviewInterval(finalScore, attempts, hintsUsed || 0));
            return date;
            })()
        : null;
        // update or create progress record 
        
        const progress = await Progress.findOneAndUpdate(
            { userId, lessonId },
            {
                $set: {
                    completed: true,
                    score: finalScore,
                    hintsUsed: hintsUsed || 0,
                    needsReview: needsReview,
                    reviewAt: reviewAt,
                    // Only the first completion stamps completedAt; a replay is a
                    // review and shouldn't rewrite when they originally finished.
                    ...(alreadyCompleted ? {} : { completedAt: new Date() }),
                },
                $inc: { attempts: 1 },
            },
            { new: true, upsert: true }
        );

        // Re-completing an already-finished lesson must not pay out again.
        // The review fields above are still refreshed; only XP is withheld.
        if (alreadyCompleted) {
            successResponse(
                res,
                {
                    progress,
                    xpAwarded: 0,
                    totalXp: profile.xp,
                    rankUp: null,
                    alreadyCompleted: true,
                },
                "Lesson already completed — no additional XP awarded",
                StatusCodes.OK
            );
            return;
        }

        // Award XP on the student's profile — xp/rank/completedLessons live there now.
        const xpAwarded = Math.round(lesson.xpReward * (finalScore / 100));
        const updatedProfile = await StudentProfile.findOneAndUpdate(
            { userId },
            {
                $inc: { xp: xpAwarded } ,
                $addToSet: { completedLessons: lessonId }
            },
            { new: true }
        );

        if(!updatedProfile) {
            errorResponse(res, "Student profile not found", StatusCodes.NOT_FOUND)
            return;
        }

        // check if rank changed
        const newXp = updatedProfile.xp;
        let newRank = updatedProfile.rank;
        if (newXp >= 1500) newRank = "architect";
        else if (newXp >= 700) newRank = "builder";
        else if (newXp >= 300) newRank = "debugger";
        else if (newXp >= 100) newRank = "glitcher";
        else newRank = "crasher";

        // Only update if rank changed
        if (newRank !== updatedProfile.rank) {
        await StudentProfile.findOneAndUpdate({ userId }, { rank: newRank });
        }

        // Send response
        successResponse(
            res,
            {
                progress,
                xpAwarded,
                totalXp: updatedProfile.xp,
                rankUp: newRank !== updatedProfile.rank ? newRank : null,
                alreadyCompleted: false},
            "Lesson completed successfully",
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
      .populate("lessonId")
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
    const lessons = await Lesson.find({ pathId, academyId: req.user?.academyId }).sort({floor: 1, order: 1})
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