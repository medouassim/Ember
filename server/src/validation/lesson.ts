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