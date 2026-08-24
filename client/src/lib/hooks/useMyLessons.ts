"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export type MyLesson = {
  _id: string;
  title: string;
  type: "theory" | "quiz" | "challenge";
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
