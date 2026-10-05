"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { LessonType } from "@/lib/lessonTypes";

export type MyLesson = {
  _id: string;
  title: string;
  type: LessonType;
  floor: number;
  pathId: string;
};

export function useMyLessons(enabled = true) {
  return useQuery<MyLesson[]>({
    queryKey: ["my-lessons"],
    queryFn: async () => {
      const res = await api.get("/instructor/lessons");
      return res.data.data;
    },
    enabled,
  });
}
