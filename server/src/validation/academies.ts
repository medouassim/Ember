import { z } from "zod/v4";
import {
  HERO_BACKGROUND_KINDS,
  HERO_ICON_SET_IDS,
  MAX_HERO_ICONS,
  READY_BACKGROUND_PRESET_IDS,
  isHeroIconName,
} from "../utils/landingOptions.js";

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
  pathName: z.string().min(2).max(40).optional(),
});

export const academySlugParamsSchema = z.object({
  slug: z.string().min(2, "Invalid academy slug"),
});

export const updateAcademySettingsSchema = z.object({
  // The academy's subject ("coding", "physics", ...). Same constraints as
  // createAcademySchema: omitting it leaves the stored value alone.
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
  // The landing hero (Session G). Each object is replaced as a whole.
  location: z
    .object({
      place: z.string().trim().max(60, "Place is too long (60 characters at most)"),
      latitude: z.number().min(-90, "Latitude must be between -90 and 90").max(90, "Latitude must be between -90 and 90").nullable(),
      longitude: z.number().min(-180, "Longitude must be between -180 and 180").max(180, "Longitude must be between -180 and 180").nullable(),
    })
    .refine((l) => (l.latitude === null) === (l.longitude === null), {
      message: "Enter both latitude and longitude, or neither",
    })
    .optional(),
  // "image" is accepted only if an image was uploaded (checked in the
  // controller); the image itself is set by the upload route alone.
  heroBackground: z
    .object({
      kind: z.enum(HERO_BACKGROUND_KINDS),
      presetId: z.enum(READY_BACKGROUND_PRESET_IDS, "Unknown background").optional(),
    })
    .refine((b) => b.kind !== "preset" || b.presetId !== undefined, {
      message: "Pick a background preset",
    })
    .optional(),
  heroIcons: z
    .object({
      setId: z.enum(HERO_ICON_SET_IDS as [string, ...string[]], "Unknown icon set").nullable(),
      names: z
        .array(z.string().refine(isHeroIconName, "Unknown icon"))
        .max(MAX_HERO_ICONS, `You can pick up to ${MAX_HERO_ICONS} icons`)
        .refine((names) => new Set(names).size === names.length, "Each icon can be picked once"),
    })
    .optional(),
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