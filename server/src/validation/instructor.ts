import { z } from "zod/v4";
import { objectIdSchema } from "./common.js";

export const createLessonSchema = z.object({
  title: z.string().min(3).max(100),
  floor: z.number().min(0).max(20),
  order: z.number().min(1),
  type: z.enum(["theory", "quiz"]),
  pathId: objectIdSchema,
  mdxSlug: z.string().min(3),
  xpReward: z.number().min(1).optional(),
  content: z.string().optional(),
});

export const createInstructorSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(50, "Username must be at most 50 characters")
    .regex(/^[a-zA-Z0-9_-]+$/, "Username can only contain letters, numbers, underscores, and hyphens"),
  email: z
    .string()
    .email("Invalid email address")
    .max(255, "Email must be at most 255 characters"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password must be at most 100 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/\d/, "Password must contain at least one number")
    .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, "Password must contain at least one symbol"),
});

export const updateLessonSchema = createLessonSchema.partial();

export type CreateLessonInput = z.infer<typeof createLessonSchema>;
export type UpdateLessonInput = z.infer<typeof updateLessonSchema>;
export type CreateInstructorInput = z.infer<typeof createInstructorSchema>;