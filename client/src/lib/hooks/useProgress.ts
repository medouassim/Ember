"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { LessonType } from "@/lib/lessonTypes";

export type ProgressLesson = {
  lesson: {
    _id: string;
    title: string;
    type: LessonType;
    floor: number;
    xpReward: number;
  };
  completed: boolean;
  score: number;
  attempts: number;
  needsReview: boolean;
};

export type ProgressFloor = {
  floor: number;
  totalLessons: number;
  completedLessons: number;
  completed: boolean;
  lessons: ProgressLesson[];
};

export function useProgress(pathId: string | null | undefined) {
  return useQuery<{ pathId: string; floors: ProgressFloor[] }>({
    queryKey: ["progress", pathId],
    queryFn: async () => {
      const res = await api.get(`/progress/${pathId}`);
      return res.data.data;
    },
    enabled: !!pathId,
  });
}

// Adapts the backend's per-lesson progress shape into the summarized
// per-floor shape FloorMap renders (title/xp/status aren't stored anywhere,
// so they're derived here).
export function toFloorMapFloors(progressFloors: ProgressFloor[]) {
  let currentAssigned = false;

  return progressFloors.map((f) => {
    const xp = f.lessons.reduce((sum, l) => sum + l.lesson.xpReward, 0);
    const earnedXp = f.lessons.reduce(
      (sum, l) => sum + (l.completed ? l.lesson.xpReward : 0),
      0
    );

    let status: "completed" | "current" | "locked";
    if (f.completed) {
      status = "completed";
    } else if (!currentAssigned) {
      status = "current";
      currentAssigned = true;
    } else {
      status = "locked";
    }

    return {
      number: f.floor,
      title: `Floor ${f.floor}`,
      lessons: f.totalLessons,
      completedLessons: f.completedLessons,
      xp,
      earnedXp,
      status,
    };
  });
}

// First not-yet-completed lesson across floors, in order — used to deep-link
// "Continue where you left off" straight to the next lesson.
export function findContinueLesson(floors: ProgressFloor[]) {
  for (const floor of floors) {
    for (const l of floor.lessons) {
      if (!l.completed) return l.lesson;
    }
  }
  return null;
}

export function computeCompletionPct(floors: ProgressFloor[]): number {
  const total = floors.reduce((sum, f) => sum + f.totalLessons, 0);
  const completed = floors.reduce((sum, f) => sum + f.completedLessons, 0);
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}
