import type { Types } from "mongoose";
import Lesson from "../models/Lesson.js";

// Server-managed lesson order within a floor: always contiguous 1..n.
// Instructors never set `order`; these helpers are the only writers.

type FloorRef = { pathId: Types.ObjectId | string; floorId: Types.ObjectId | string };

/** Order for a lesson appended at the end of the floor. */
export async function nextOrderInFloor(floor: FloorRef): Promise<number> {
  const last = await Lesson.findOne(floor).sort({ order: -1 }).select("order").lean();
  return (last?.order ?? 0) + 1;
}

/**
 * Rewrites the floor's orders to 1..n, keeping the current sequence. Ties
 * (two concurrent appends computing the same order) break by createdAt, then
 * _id, so the result is deterministic. Only changed documents are written.
 */
export async function renumberFloor(floor: FloorRef): Promise<void> {
  const lessons = await Lesson.find(floor)
    .sort({ order: 1, createdAt: 1, _id: 1 })
    .select("order")
    .lean();

  const ops = lessons.flatMap((lesson, index) =>
    lesson.order === index + 1
      ? []
      : [{ updateOne: { filter: { _id: lesson._id }, update: { $set: { order: index + 1 } } } }]
  );
  if (ops.length > 0) await Lesson.bulkWrite(ops);
}

/** Sets the floor's order to exactly `lessonIds` (already validated). */
export async function applyFloorOrder(lessonIds: string[]): Promise<void> {
  if (lessonIds.length === 0) return;
  await Lesson.bulkWrite(
    lessonIds.map((id, index) => ({
      updateOne: { filter: { _id: id }, update: { $set: { order: index + 1 } } },
    }))
  );
}
