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

export const updateAcademySettingsSchema = z.object({
  // The academy's subject ("coding", "physics", ...). Same constraints as
  // createAcademySchema, minus the default — omitting it here must leave the
  // stored value alone rather than resetting it to "coding".
  pathName: z
    .string()
    .trim()
    .min(2, "Subject is too short")
    .max(40, "Subject is too long")
    .optional(),
  tagline: z
    .object({
      prefix: z.string().max(60, "Too long").optional(),
      highlight: z.string().max(60, "Too long").optional(),
      suffix: z.string().max(60, "Too long").optional(),
    })
    .optional(),
  heroSubtitle: z.string().max(300, "Too long").optional(),
  theme: z
    .object({
      primaryColor: z.string().optional(),
      secondaryColor: z.string().optional(),
      backgroundColor: z.string().optional(),
      surfaceColor: z.string().optional(),
      textColor: z.string().optional(),
      textMutedColor: z.string().optional(),
      borderColor: z.string().optional(),
    })
    .optional(),

  // AI tutor personality. Flat fields rather than a nested object, so a partial
  // payload naturally leaves the others untouched.
  aiTutorName: z
    .string()
    .trim()
    .min(1, "Tutor name can't be empty")
    .max(40, "Tutor name is too long")
    .optional(),
  aiTutorTone: z
    .enum(["formal", "casual", "funny", "strict", "encouraging"])
    .optional(),
  aiTutorFormality: z.enum(["professional", "friendly", "very_casual"]).optional(),
  aiTutorHumor: z.enum(["none", "occasional", "frequent"]).optional(),
  aiTutorCustomDescription: z
    .string()
    .max(500, "Description must be 500 characters or fewer")
    .optional(),
});