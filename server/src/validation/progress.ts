import { z } from "zod/v4";
import { objectIdSchema } from "./common.js";

export const completeLessonSchema = z.object({
  lessonId: z.string().min(1, "lessonId is required"),
  score: z.number().min(0).max(100).optional(),
  hintsUsed: z.number().min(0).optional(),
});

export const pathIdParamSchema = z.object({
  pathId: objectIdSchema,
});

export type CompleteLessonInput = z.infer<typeof completeLessonSchema>;