import { z } from "zod/v4";

export const createInquirySchema = z.object({
  name: z.string().min(2, "Name is too short").max(100),
  email: z.string().email("Invalid email address").max(255),
  phone: z.string().max(30).optional(),
  academyName: z.string().min(2, "Academy name is too short").max(100),
  message: z.string().max(2000).optional(),
});

export type CreateInquiryInput = z.infer<typeof createInquirySchema>;
