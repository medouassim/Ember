import { StatusCodes } from "http-status-codes";
import type { Types } from "mongoose";
import Lesson, { type ILessonDocument } from "../models/Lesson.js";
import Path, { type IPathDocument } from "../models/Path.js";
import Progress from "../models/Progress.js";
import { computePathState, type PathState } from "./pathState.js";
import { HttpError } from "../utils/httpError.js";

export const LESSON_LOCKED = "LESSON_LOCKED";

/**
 * A student's unlock state for one path: the path, its lessons, and the
 * computed state from their completed lessons.
 */
export async function loadPathStateFor(
  userId: Types.ObjectId,
  pathId: Types.ObjectId | string
): Promise<{ path: IPathDocument; state: PathState } | null> {
  const path = await Path.findById(pathId).select("floors unlockThreshold");
  if (!path) return null;

  const lessons = await Lesson.find({ pathId: path._id })
    .select("floorId order createdAt")
    .lean();
  const completed = await Progress.find({
    userId,
    lessonId: { $in: lessons.map((l) => l._id) },
    completed: true,
  })
    .select("lessonId")
    .lean();

  const state = computePathState({
    floors: path.floors,
    lessons,
    completedLessonIds: completed.map((p) => p.lessonId),
    unlockThreshold: path.unlockThreshold,
  });
  return { path, state };
}

/**
 * No-op for instructors and owners. For students, throws 403
 * { code: "LESSON_LOCKED" } unless the lesson is accessible under the path's
 * unlock rules (lib/pathState.ts). Enrollment is checked separately.
 */
export async function assertLessonAccessible(
  user: { _id: Types.ObjectId; role: string } | undefined,
  lesson: ILessonDocument
): Promise<void> {
  if (user?.role !== "student") return;

  const loaded = await loadPathStateFor(user._id, lesson.pathId);
  const lessonState = loaded?.state.lessons.get(String(lesson._id));
  if (!lessonState || lessonState.locked) {
    throw new HttpError(
      StatusCodes.FORBIDDEN,
      "This lesson is locked. Finish the lessons before it first.",
      LESSON_LOCKED
    );
  }
}

/** { _id, name } of the lesson's floor, for lesson responses. */
export function floorInfo(
  path: { floors: { _id: Types.ObjectId; name: string }[] } | null | undefined,
  lesson: { floorId: Types.ObjectId }
): { _id: Types.ObjectId; name: string } | null {
  const floor = path?.floors.find((f) => f._id.equals(lesson.floorId));
  return floor ? { _id: floor._id, name: floor.name } : null;
}
