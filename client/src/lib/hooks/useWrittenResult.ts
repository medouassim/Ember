"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import api from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { WrittenResult } from "@/lib/written";

export function writtenResultKey(lessonId: string) {
  return ["written-result", lessonId] as const;
}

// The student's evaluated one-to-one submission, or null when they haven't
// submitted yet (the endpoint 404s). Shared by the lesson page (tutor
// suspension) and WrittenRunner (form vs. review).
export function useWrittenResult(lessonId: string, enabled: boolean) {
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();

  return useQuery<WrittenResult | null>({
    queryKey: writtenResultKey(lessonId),
    queryFn: async () => {
      try {
        const res = await api.get(`/lessons/${lessonId}/written/result`);
        const result = res.data.data as WrittenResult;
        // Fetching the result can repair a completion that never landed
        // server-side. Refresh XP here — once per fetch — rather than in an
        // effect (refreshUser isn't referentially stable).
        if (result.completionRepaired) {
          queryClient.invalidateQueries({ queryKey: ["me"] });
          void refreshUser();
        }
        return result;
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 404) return null;
        throw err;
      }
    },
    enabled,
  });
}
