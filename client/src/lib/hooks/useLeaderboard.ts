"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

// Flattened server-side from StudentProfile + its linked User. `_id` is the
// user's id, so the page can highlight the logged-in student's own row.
export type LeaderboardEntry = {
  _id: string;
  username: string;
  rank: string;
  xp: number;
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
