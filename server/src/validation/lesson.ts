import { z } from "zod/v4";
import { objectIdSchema } from "./common.js";

export const lessonParamsSchema = z.object({
  pathId: objectIdSchema,
  floor: z.string().regex(/^\d+$/, "Floor must be a number"),
});

export const lessonByIdParamsSchema = z.object({
  pathId: objectIdSchema,
  floor: z.string().regex(/^\d+$/, "Floor must be a number"),
  id: z.string().min(24, "Invalid lesson ID"),
});

export const lessonIdOnlyParamsSchema = z.object({
  id: z.string().min(24, "Invalid lesson ID"),
});

export const lessonObjectIdParamsSchema = z.object({
  id: objectIdSchema,
});

export const submitQuizSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: objectIdSchema,
        selectedChoiceIds: z.array(objectIdSchema).max(8),
      })
    )
    .max(30),
});

export type SubmitQuizInput = z.infer<typeof submitQuizSchema>;
