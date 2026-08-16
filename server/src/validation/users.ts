import { z } from "zod/v4";

export const updateProfileSchema = z.object({
  house: z.enum([
    "intro-computers",
    "frontend", 
    "backend",
    "fullstack",
    "cs-fundamentals",
    "nextjs",
  ]).optional(),
  avatarUrl: z.string().url("Invalid URL").optional(),
  username: z
    .string()
    .min(3)
    .max(20)
    .regex(/^[a-zA-Z0-9_-]+$/)
    .optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;