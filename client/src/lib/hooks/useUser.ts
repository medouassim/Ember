"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { StudentProfile } from "@/types/StudentProfile";

export type CurrentUser = {
  _id: string;
  username: string;
  email: string;
  role: "student" | "instructor" | "owner";
  academyId: string;
  avatarUrl?: string;
  // Learning state arrives nested from /users/me — null for instructors/owners.
  studentProfile?: StudentProfile | null;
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
