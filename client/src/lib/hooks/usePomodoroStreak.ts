"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export function usePomodoroStreak(enabled = true) {
  return useQuery<{ pomodoroStreak: number; totalPomodoroSessions: number }>({
    queryKey: ["pomodoro-streak"],
    queryFn: async () => {
      const res = await api.get("/pomodoro/streak");
      return res.data.data;
    },
    enabled,
  });
}
