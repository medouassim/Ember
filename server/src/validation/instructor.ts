import { z } from "zod/v4";

export const createLessonSchema = z.object({
  title: z.string().min(3).max(100),
  floor: z.number().min(0).max(20),
  order: z.number().min(1),
  type: z.enum(["theory", "quiz"]),
  house: z.enum([
    "intro-computers",
    "frontend",
    "backend",
    "fullstack",
    "cs-fundamentals",
    "nextjs",
  ]),
  mdxSlug: z.string().min(3),
  xpReward: z.number().min(1).optional(),
});

export const updateLessonSchema = createLessonSchema.partial();

export type CreateLessonInput = z.infer<typeof createLessonSchema>;
export type UpdateLessonInput = z.infer<typeof updateLessonSchema>;