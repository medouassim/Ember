import { z } from "zod/v4";

export const completeLessonSchema = z.object({
  lessonId: z.string().min(1, "lessonId is required"),
  score: z.number().min(0).max(100).optional(),
  hintsUsed: z.number().min(0).optional(),
});

export const houseParamSchema = z.object({
  house: z.enum([
    "intro-computers",
    "frontend",
    "backend",
    "fullstack",
    "cs-fundamentals",
    "nextjs",
  ]),
});

export type CompleteLessonInput = z.infer<typeof completeLessonSchema>;