"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export type Path = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  accentColor: string;
  goldColor: string;
  lightColor: string;
  tags?: string[];
  // Ordered floors (array position = floor order).
  floors?: { _id: string; name: string; description?: string }[];
  // % of the previous floor needed to unlock the next (100 = strict).
  unlockThreshold?: number;
  createdBy?: string;
};

export type PathFloor = NonNullable<Path["floors"]>[number];

export const PATHS_KEY = ["paths"] as const;

export function usePaths() {
  return useQuery<Path[]>({
    queryKey: PATHS_KEY,
    queryFn: async () => {
      const res = await api.get("/paths");
      return res.data.data;
    },
  });
}
