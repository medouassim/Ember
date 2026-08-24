"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export type CurrentUser = {
  _id: string;
  username: string;
  email: string;
  role: "student" | "instructor" | "owner";
  academyId: string;
  rank: string;
  xp: number;
  enrolledPaths: string[];
  activePathId: string | null;
};

export function useUser(enabled = true) {
  return useQuery<CurrentUser>({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await api.get("/users/me");
      return res.data.data;
    },
    enabled,
  });
}
