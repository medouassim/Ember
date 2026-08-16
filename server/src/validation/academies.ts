import { z } from "zod/v4";

export const createAcademySchema = z.object({
  name: z.string().min(2, "Academy name is too short").max(60),
  slug: z
    .string()
    .min(2, "Slug is too short")
    .max(40)
    .regex(
      /^[a-z0-9-]+$/,
      "Slug can only contain lowercase letters, numbers and hyphens",
    ),
  pathName: z.string().min(2).max(40).default("coding"),
});

export const academySlugParamsSchema = z.object({
  slug: z.string().min(2, "Invalid academy slug"),
});