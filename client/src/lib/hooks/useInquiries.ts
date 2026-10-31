"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import platformAdminApi from "@/lib/platformAdminApi";
import { ADMIN_ACADEMIES_KEY } from "@/lib/hooks/useAdminAcademies";

export type InquiryStatus = "new" | "accepted" | "rejected" | "archived";

export type Inquiry = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  academyName: string;
  message?: string;
  status: InquiryStatus;
  createdAt: string;
  // Set once acceptInquiry creates the academy — lets the UI link an
  // accepted inquiry straight to the academy it became.
  createdAcademyId?: string;
};

export type InquiryFilters = {
  status?: InquiryStatus;
  search?: string;
  sort?: "newest" | "oldest";
};

export type AcceptInquiryResult = {
  academy: {
    _id: string;
    name: string;
    slug: string;
    pathName: string;
  };
  owner: {
    _id: string;
    username: string;
    email: string;
    temporaryPassword: string;
  };
};

const INQUIRIES_KEY = ["admin", "inquiries"];
// Accepting an inquiry creates a real academy, so the admin's academy list
// needs to refetch too.

// Filters are sent to the server and included in the queryKey, so changing
// any of them naturally triggers a refetch — no client-side filtering here.
export function useInquiries(filters: InquiryFilters = {}) {
  const { status, search, sort } = filters;

  return useQuery<Inquiry[]>({
    queryKey: [...INQUIRIES_KEY, { status, search, sort }],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (status) params.status = status;
      if (search) params.search = search;
      if (sort) params.sort = sort;

      const res = await platformAdminApi.get("/admin/inquiries", { params });
      return res.data.data;
    },
  });
}

export function useUpdateInquiryStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: InquiryStatus }) => {
      const res = await platformAdminApi.patch(`/admin/inquiries/${id}`, { status });
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INQUIRIES_KEY });
    },
  });
}

// Accepting is a distinct action, not a plain status update — it creates a
// real Academy + owner User on the backend, so it's a POST to its own
// endpoint rather than PATCH .../inquiries/:id { status: "accepted" }.
export function useAcceptInquiry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<AcceptInquiryResult> => {
      const res = await platformAdminApi.post(`/admin/inquiries/${id}/accept`);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INQUIRIES_KEY });
      queryClient.invalidateQueries({ queryKey: ADMIN_ACADEMIES_KEY });
    },
  });
}

export function useDeleteInquiry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await platformAdminApi.delete(`/admin/inquiries/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INQUIRIES_KEY });
    },
  });
}
