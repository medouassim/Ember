import { z } from "zod/v4";
import { objectIdSchema } from "./common.js";

export const createInquirySchema = z.object({
  name: z.string().min(2, "Name is too short").max(100),
  email: z.string().email("Invalid email address").max(255),
  phone: z.string().max(30).optional(),
  academyName: z.string().min(2, "Academy name is too short").max(100),
  message: z.string().max(2000).optional(),
});

export const inquiryIdParamsSchema = z.object({
  id: objectIdSchema,
});

// "accepted" is deliberately excluded — accepting an inquiry creates a
// real Academy + owner account, so it only happens through the dedicated
// POST /inquiries/:id/accept endpoint, never this generic status PATCH.
export const updateInquiryStatusSchema = z.object({
  status: z.enum(["new", "rejected", "archived"], {
    message: "Status must be one of: new, rejected, archived",
  }),
});

export const getInquiriesQuerySchema = z.object({
  status: z.enum(["new", "accepted", "rejected", "archived"]).optional(),
  search: z.string().max(255).optional(),
  sort: z.enum(["newest", "oldest"]).optional(),
});

export type CreateInquiryInput = z.infer<typeof createInquirySchema>;
export type UpdateInquiryStatusInput = z.infer<typeof updateInquiryStatusSchema>;
export type GetInquiriesQuery = z.infer<typeof getInquiriesQuerySchema>;
