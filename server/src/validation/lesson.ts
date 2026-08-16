import { z } from "zod/v4";

const houseEnum = z.enum([
  "intro-computers",
  "frontend",
  "backend",
  "fullstack",
  "cs-fundamentals",
  "nextjs",
]);

export const lessonParamsSchema = z.object({
  house: houseEnum,
  floor: z.string().regex(/^\d+$/, "Floor must be a number"),
});

export const lessonByIdParamsSchema = z.object({
  house: houseEnum,
  floor: z.string().regex(/^\d+$/, "Floor must be a number"),
  id: z.string().min(24, "Invalid lesson ID"),
});