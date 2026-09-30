import { z } from "zod/v4";

const hexColor = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Must be a valid hex color");

export const createPathSchema = z.object({
  name: z.string().min(2, "Name is too short").max(60),
  slug: z
    .string()
    .min(2, "Slug is too short")
    .max(40)
    .regex(
      /^[a-z0-9-]+$/,
      "Slug can only contain lowercase letters, numbers and hyphens",
    ),
  description: z.string().min(1, "Description is required").max(500),
  accentColor: hexColor,
  goldColor: hexColor,
  lightColor: hexColor,
  tags: z
    .array(z.string().trim().min(1).max(30, "Tag is too long"))
    .max(8, "You can add up to 8 tags")
    .optional(),
});

export type CreatePathInput = z.infer<typeof createPathSchema>;
