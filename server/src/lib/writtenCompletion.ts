import { logger } from "../config/logger.js";
import Lesson from "../models/Lesson.js";
import Progress from "../models/Progress.js";
import type { IWrittenSubmissionDocument } from "../models/WrittenSubmission.js";
import { getEnrolledProfile, recordLessonCompletion } from "./lessonCompletion.js";

/**
 * Self-heal for a written submission that was graded but whose completion
 * never landed (e.g. the request died between saving the evaluation and
 * recording progress). If the student's Progress for the lesson isn't
 * completed, completion is recorded now with the stored score.
 *
 * Safe to call repeatedly: it does nothing once Progress is completed, and
 * recordLessonCompletion only pays XP on the first completion (decided
 * atomically), so concurrent repairs can't double-pay.
 */
export async function reconcileWrittenCompletion(
  submission: IWrittenSubmissionDocument
): Promise<{ repaired: boolean; xpAwarded: number }> {
  const none = { repaired: false, xpAwarded: 0 };
  if (submission.status !== "evaluated" || submission.score === undefined) return none;

  const done = await Progress.exists({
    userId: submission.userId,
    lessonId: submission.lessonId,
    completed: true,
  });
  if (done) return none;

  const lesson = await Lesson.findOne({ _id: submission.lessonId, academyId: submission.academyId });
  if (!lesson) return none;

  // Same rule as a normal completion: only on paths the student is enrolled in.
  const enrollment = await getEnrolledProfile(submission.userId, lesson);
  if (!enrollment.ok) return none;

  const completion = await recordLessonCompletion({
    userId: submission.userId,
    lesson,
    profile: enrollment.profile,
    score: submission.score,
    hintsUsed: 0,
  });
  if (!completion) return none;

  logger.warn("Repaired missing completion for an evaluated written submission", {
    lessonId: lesson.id,
    userId: submission.userId.toString(),
    score: submission.score,
    xpAwarded: completion.xpAwarded,
  });
  return { repaired: true, xpAwarded: completion.xpAwarded };
}
