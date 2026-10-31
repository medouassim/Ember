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
  // Optional card label and watermark icon (an allowlisted lucide name).
  label?: string;
  icon?: string;
  // Ordered floors (array position = floor order).
  floors?: { _id: string; name: string; description?: string }[];
  // % of the previous floor needed to unlock the next (100 = strict).
  unlockThreshold?: number;
  createdBy?: string;
};

export type PathFloor = NonNullable<Path["floors"]>[number];

export const PATHS_KEY = ["paths"] as const;

// The signed-in user's academy paths (needs a login). `enabled` is false on
// public pages for logged-out visitors, who use usePublicPaths instead.
export function usePaths(enabled = true) {
  return useQuery<Path[]>({
    queryKey: PATHS_KEY,
    queryFn: async () => {
      const res = await api.get("/paths");
      return res.data.data;
    },
    enabled,
  });
}

// GET /academies/:slug/paths: public card fields, no ids or lesson content.
export type PublicPath = Pick<Path, "name" | "slug" | "description" | "accentColor" | "goldColor" | "lightColor" | "tags" | "label" | "icon"> & {
  floorCount: number;
  lessonCount: number;
};

export function usePublicPaths(academySlug: string | undefined) {
  return useQuery<PublicPath[]>({
    queryKey: ["public-paths", academySlug],
    queryFn: async () => {
      const res = await api.get(`/academies/${academySlug}/paths`);
      return res.data.data;
    },
    enabled: Boolean(academySlug),
  });
}
