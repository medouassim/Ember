"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { LessonType } from "@/lib/lessonTypes";

// GET /progress/:pathId — the server computes every lock/unlock state
// (server/src/lib/pathState.ts). The client renders it as-is and never
// derives locks itself.

export type FloorState = "completed" | "current" | "available" | "locked" | "empty";

export type ProgressLesson = {
  _id: string;
  title: string;
  type: LessonType;
  xpReward: number;
  completed: boolean;
  locked: boolean;
};

export type ProgressFloor = {
  _id: string;
  name: string;
  description: string | null;
  state: FloorState;
  completedCount: number;
  total: number;
  lessons: ProgressLesson[];
};

export type PathProgress = {
  pathId: string;
  // 0–100: % of the previous floor needed to unlock the next (100 = strict).
  unlockThreshold: number;
  // First open, unfinished lesson of the current floor; null when none.
  nextLessonId: string | null;
  floors: ProgressFloor[];
};

export function usePathProgress(pathId: string | null | undefined) {
  return useQuery<PathProgress>({
    // Keep the ["progress", pathId] key: completion flows invalidate ["progress"].
    queryKey: ["progress", pathId],
    queryFn: async () => {
      const res = await api.get(`/progress/${pathId}`);
      return res.data.data;
    },
    enabled: !!pathId,
  });
}

// Whole-path completion from the server's per-floor counts.
export function progressPct(progress: PathProgress | undefined): number {
  if (!progress) return 0;
  const total = progress.floors.reduce((sum, f) => sum + f.total, 0);
  const done = progress.floors.reduce((sum, f) => sum + f.completedCount, 0);
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

// Looks up a lesson the server pointed at (e.g. nextLessonId) for display.
export function findLessonById(progress: PathProgress | undefined, lessonId: string | null) {
  if (!progress || !lessonId) return null;
  for (const floor of progress.floors) {
    const lesson = floor.lessons.find((l) => l._id === lessonId);
    if (lesson) return { lesson, floor };
  }
  return null;
}
