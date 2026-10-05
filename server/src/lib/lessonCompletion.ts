import type { Types } from "mongoose";
import { StatusCodes } from "http-status-codes";
import Progress, { IProgressDocument } from "../models/Progress.js";
import StudentProfile from "../models/StudentProfile.js";
import type { ILessonDocument } from "../models/Lesson.js";
import type { IStudentProfile, StudentRank } from "../types/models/studentProfile.js";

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

function rankForXp(xp: number): StudentRank {
  if (xp >= 1500) return "architect";
  if (xp >= 700) return "builder";
  if (xp >= 300) return "debugger";
  if (xp >= 100) return "glitcher";
  return "crasher";
}

/**
 * Loads the student's profile and checks they're enrolled in the lesson's
 * path. enrolledPaths only ever holds paths from the student's own academy,
 * so this also keeps other academies' lessons out of reach.
 */
export async function getEnrolledProfile(
  userId: Types.ObjectId | undefined,
  lesson: ILessonDocument
): Promise<
  | { ok: true; profile: IStudentProfile }
  | { ok: false; status: number; message: string }
> {
  const profile = await StudentProfile.findOne({ userId });
  if (!profile) {
    return { ok: false, status: StatusCodes.NOT_FOUND, message: "Student profile not found" };
  }

  const isEnrolled = profile.enrolledPaths.some(
    (enrolledPathId) => enrolledPathId.toString() === lesson.pathId.toString()
  );
  if (!isEnrolled) {
    return {
      ok: false,
      status: StatusCodes.FORBIDDEN,
      message: "You must be enrolled in this path to complete lessons in it",
    };
  }

  return { ok: true, profile };
}

export interface CompletionResult {
  progress: IProgressDocument | null;
  bestScore: number;
  xpAwarded: number;
  totalXp: number;
  rankUp: StudentRank | null;
  alreadyCompleted: boolean;
}

/**
 * Shared core of POST /progress/complete and POST /lessons/:id/quiz/submit.
 * `score` must already be server-determined — never a client-reported value
 * for theory or quiz lessons. Returns null if the profile vanished mid-request.
 *
 * XP is paid once, on the first completion. Replays (incl. quiz retakes)
 * still refresh the score, bestScore, attempts and review fields.
 */
export async function recordLessonCompletion(params: {
  userId: Types.ObjectId;
  lesson: ILessonDocument;
  profile: IStudentProfile;
  score: number;
  hintsUsed: number;
}): Promise<CompletionResult | null> {
  const { userId, lesson, profile, score, hintsUsed } = params;
  const lessonId = lesson._id;

  // Read once for attempt-based review scheduling (as before).
  const existingProgress = await Progress.findOne({ userId, lessonId });
  const attempts = existingProgress ? existingProgress.attempts + 1 : 1;

  // Records from before bestScore existed: treat their score as the best.
  const legacyBest =
    existingProgress?.completed && existingProgress.bestScore === undefined
      ? existingProgress.score
      : 0;

  // Spaced repetition always follows the latest score.
  const isPerfect = score === 100 && attempts === 1 && hintsUsed === 0;
  const needsReview = lesson.type !== "theory" && !isPerfect;
  const reviewAt = needsReview
    ? (() => {
        const date = new Date();
        date.setDate(date.getDate() + getReviewInterval(score, attempts, hintsUsed));
        return date;
      })()
    : null;

  // Returns the document as it was *before* this update, so alreadyCompleted
  // comes from the same atomic write — a double-clicked submit can't pay twice.
  const before = await Progress.findOneAndUpdate(
    { userId, lessonId },
    {
      $set: {
        completed: true,
        score,
        hintsUsed,
        needsReview,
        reviewAt,
      },
      $max: { bestScore: Math.max(score, legacyBest) },
      // $min keeps the first completion's timestamp; a replay is a review
      // and shouldn't rewrite when they originally finished.
      $min: { completedAt: new Date() },
      $inc: { attempts: 1 },
    },
    { upsert: true, returnDocument: "before" }
  );

  const alreadyCompleted = before?.completed === true;
  const bestScore = Math.max(before?.bestScore ?? 0, legacyBest, score);

  const progress = await Progress.findOne({ userId, lessonId });

  if (alreadyCompleted) {
    return { progress, bestScore, xpAwarded: 0, totalXp: profile.xp, rankUp: null, alreadyCompleted };
  }

  const xpAwarded = Math.round(lesson.xpReward * (score / 100));

  // Award XP on the student's profile — xp/rank/completedLessons live there now.
  const updatedProfile = await StudentProfile.findOneAndUpdate(
    { userId },
    {
      $inc: { xp: xpAwarded },
      $addToSet: { completedLessons: lessonId },
    },
    { returnDocument: "after" }
  );
  if (!updatedProfile) return null;

  const newRank = rankForXp(updatedProfile.xp);
  const rankUp = newRank !== updatedProfile.rank ? newRank : null;
  if (rankUp) {
    await StudentProfile.findOneAndUpdate({ userId }, { rank: newRank });
  }

  return { progress, bestScore, xpAwarded, totalXp: updatedProfile.xp, rankUp, alreadyCompleted };
}
