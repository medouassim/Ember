"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export function useUser() {
  return useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await api.get("/users/me");
      return res.data.data; 
    },
  });
}