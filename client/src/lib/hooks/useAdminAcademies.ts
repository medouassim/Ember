"use client";

import { useQuery } from "@tanstack/react-query";
import platformAdminApi from "@/lib/platformAdminApi";

// What the admin dashboard lists. Served by the platform-admin-only
// GET /admin/academies; the public GET /academies has no owners or plans.
export type AdminAcademy = {
  _id: string;
  name: string;
  slug: string;
  pathName: string;
  plan: "free" | "premium";
  createdAt: string;
  // Populated server-side to just { _id, username }, never the email.
  ownerId?: { _id: string; username: string } | string;
};

// useInquiries invalidates this key when an inquiry is accepted, since that
// creates an academy.
export const ADMIN_ACADEMIES_KEY = ["admin", "academies"];

export function useAdminAcademies() {
  return useQuery<AdminAcademy[]>({
    queryKey: ADMIN_ACADEMIES_KEY,
    queryFn: async () => {
      const res = await platformAdminApi.get("/admin/academies");
      return res.data.data;
    },
  });
}
