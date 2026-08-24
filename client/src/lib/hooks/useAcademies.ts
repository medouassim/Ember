"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export type Academy = {
  _id: string;
  name: string;
  slug: string;
  pathName: string;
  plan: "free" | "premium";
  createdAt: string;
  // Populated server-side to just { _id, username } — never email, since
  // this comes from the public, unauthenticated /academies endpoint.
  ownerId?: { _id: string; username: string } | string;
};

export function useAcademies() {
  return useQuery<Academy[]>({
    queryKey: ["academies"],
    queryFn: async () => {
      const res = await api.get("/academies");
      return res.data.data;
    },
  });
}
