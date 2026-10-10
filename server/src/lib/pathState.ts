// Pure path/floor/lesson unlock rules — no DB access. Used for the progress
// response (what the student sees) and for enforcement (assertLessonAccessible),
// so both always agree.

type Id = { toString(): string };

export type FloorState = "completed" | "current" | "available" | "locked" | "empty";

export interface PathStateInput {
  // In path order (array position = floor order).
  floors: { _id: Id }[];
  lessons: { _id: Id; floorId: Id; order: number; createdAt?: Date }[];
  completedLessonIds: Iterable<Id>;
  // 0–100: % of the previous non-empty floor needed to unlock the next.
  unlockThreshold: number;
}

export interface FloorStateResult {
  floorId: string;
  state: FloorState;
  unlocked: boolean;
  completedCount: number;
  total: number;
  // Lesson ids in floor order.
  lessonIds: string[];
}

export interface LessonStateResult {
  completed: boolean;
  locked: boolean;
}

export interface PathState {
  floors: FloorStateResult[];
  lessons: Map<string, LessonStateResult>;
  nextLessonId: string | null;
}

function byOrder(
  a: { order: number; createdAt?: Date; _id: Id },
  b: { order: number; createdAt?: Date; _id: Id }
): number {
  if (a.order !== b.order) return a.order - b.order;
  const at = a.createdAt?.getTime() ?? 0;
  const bt = b.createdAt?.getTime() ?? 0;
  if (at !== bt) return at - bt;
  return a._id.toString().localeCompare(b._id.toString());
}

/**
 * Rules:
 * - Floors in array order; lessons by order. Empty floors are skipped for
 *   gating (state "empty").
 * - A floor is unlocked if it's the first non-empty floor, or the threshold
 *   is 0, or the previous non-empty floor's completed % ≥ threshold, or the
 *   student has completed any lesson in it (never re-lock earned progress).
 * - A lesson is accessible if it's completed, or its floor is unlocked and
 *   it's first in the floor or the lesson before it is completed.
 * - Floor state: completed (all done) / current (first unlocked incomplete)
 *   / available (other unlocked incomplete) / locked.
 * - nextLessonId: first accessible incomplete lesson of the current floor.
 */
export function computePathState(input: PathStateInput): PathState {
  const completed = new Set(Array.from(input.completedLessonIds, (id) => id.toString()));

  const lessonsByFloor = new Map<string, PathStateInput["lessons"]>();
  for (const lesson of input.lessons) {
    const key = lesson.floorId.toString();
    const list = lessonsByFloor.get(key) ?? [];
    list.push(lesson);
    lessonsByFloor.set(key, list);
  }

  const floors: FloorStateResult[] = [];
  const lessons = new Map<string, LessonStateResult>();
  let previousPct: number | null = null; // of the previous non-empty floor
  let currentFloor: FloorStateResult | null = null;

  for (const floor of input.floors) {
    const floorId = floor._id.toString();
    const floorLessons = [...(lessonsByFloor.get(floorId) ?? [])].sort(byOrder);
    const lessonIds = floorLessons.map((l) => l._id.toString());
    const completedCount = lessonIds.filter((id) => completed.has(id)).length;
    const total = lessonIds.length;

    if (total === 0) {
      floors.push({ floorId, state: "empty", unlocked: false, completedCount: 0, total: 0, lessonIds });
      continue;
    }

    const unlocked =
      previousPct === null || // first non-empty floor
      input.unlockThreshold === 0 ||
      previousPct >= input.unlockThreshold ||
      completedCount > 0;

    lessonIds.forEach((id, index) => {
      const isCompleted = completed.has(id);
      const accessible =
        isCompleted || (unlocked && (index === 0 || completed.has(lessonIds[index - 1])));
      lessons.set(id, { completed: isCompleted, locked: !accessible });
    });

    let state: FloorState;
    if (completedCount === total) state = "completed";
    else if (!unlocked) state = "locked";
    else if (currentFloor === null) state = "current";
    else state = "available";

    const result: FloorStateResult = { floorId, state, unlocked, completedCount, total, lessonIds };
    if (state === "current") currentFloor = result;
    floors.push(result);
    previousPct = (completedCount / total) * 100;
  }

  // Lessons whose floor isn't on the path (shouldn't happen) are locked.
  for (const lesson of input.lessons) {
    const id = lesson._id.toString();
    if (!lessons.has(id)) lessons.set(id, { completed: completed.has(id), locked: !completed.has(id) });
  }

  let nextLessonId: string | null = null;
  if (currentFloor) {
    nextLessonId =
      currentFloor.lessonIds.find((id) => {
        const s = lessons.get(id)!;
        return !s.completed && !s.locked;
      }) ?? null;
  }

  return { floors, lessons, nextLessonId };
}
