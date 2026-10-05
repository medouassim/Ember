"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { LessonType } from "@/lib/lessonTypes";

export type FloorLesson = {
  _id: string;
  title: string;
  type: LessonType;
  floor: number;
  order: number;
  xpReward: number;
};

/**
 * Shared query descriptor so the expanded lesson list and the "Continue"
 * jump read from the same cache entry — Continue can pull an already-loaded
 * floor instantly, or fetch it on demand without a second network trip.
 */
export function floorLessonsQuery(pathId: string, floor: number) {
  return {
    queryKey: ["floor-lessons", pathId, floor] as const,
    queryFn: async (): Promise<FloorLesson[]> => {
      const res = await api.get(`/lessons/${pathId}/${floor}`);
      return res.data.data;
    },
  };
}

// `enabled` keeps this from firing for every floor on the page — only the
// floor the student actually opened gets fetched.
export function useFloorLessons(
  pathId: string | undefined,
  floor: number,
  enabled: boolean
) {
  return useQuery({
    ...floorLessonsQuery(pathId ?? "", floor),
    enabled: enabled && !!pathId,
  });
}
