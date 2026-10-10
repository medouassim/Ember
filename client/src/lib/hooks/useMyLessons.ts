"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { LessonType } from "@/lib/lessonTypes";

// GET /instructor/lessons — the instructor's own lessons, each with its
// floor ({ name, position on the path }) and its order within that floor.
export type MyLesson = {
  _id: string;
  title: string;
  type: LessonType;
  pathId: string;
  floorId: string;
  floor: { _id: string; name: string; position: number } | null;
  order: number;
  xpReward: number;
};

export const MY_LESSONS_KEY = ["my-lessons"] as const;

export function useMyLessons(enabled = true) {
  return useQuery<MyLesson[]>({
    queryKey: MY_LESSONS_KEY,
    queryFn: async () => {
      const res = await api.get("/instructor/lessons");
      return res.data.data;
    },
    enabled,
  });
}
