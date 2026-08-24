"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export type LeaderboardEntry = {
  _id: string;
  username: string;
  rank: string;
  xp: number;
  enrolledPaths: string[];
  activePathId: string | null;
  avatarUrl?: string;
  role: "student" | "instructor" | "owner";
};

export function useLeaderboard() {
  return useQuery<LeaderboardEntry[]>({
    queryKey: ["leaderboard"],
    queryFn: async () => {
      const res = await api.get("/users/leaderboard");
      return res.data.data;
    },
  });
}
