"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export type AcademyOverview = {
  instructorCount: number;
  studentCount: number;
  pathCount: number;
  lessonCount: number;
  totalXp: number;
  newStudentsThisWeek: number;
  newStudentsLastWeek: number;
};

export function useAcademyOverview(enabled = true) {
  return useQuery<AcademyOverview>({
    queryKey: ["academy-overview"],
    queryFn: async () => {
      const res = await api.get("/academies/overview");
      return res.data.data;
    },
    enabled,
  });
}
