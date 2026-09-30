import { z } from "zod/v4";
import { objectIdSchema } from "./common.js";

// Empty string is allowed so an individual link can be cleared, matching avatarUrl.
const socialUrlSchema = z
  .union([z.string().url("Must be a valid URL"), z.literal("")])
  .optional();

export const updateProfileSchema = z.object({
  // Enrolls in `pathId` (adds it to `enrolledPaths` if new) and makes it active.
  pathId: objectIdSchema.optional(),
  // Empty string is allowed so the field can be cleared from the profile editor.
  avatarUrl: z.union([z.string().url("Invalid URL"), z.literal("")]).optional(),
  bio: z.string().max(300, "Bio must be 300 characters or fewer").optional(),
  interests: z
    .array(z.string().trim().min(1).max(30, "Interest is too long"))
    .max(10, "You can add up to 10 interests")
    .optional(),
  socialLinks: z
    .object({
      instagram: socialUrlSchema,
      linkedin: socialUrlSchema,
      facebook: socialUrlSchema,
      twitter: socialUrlSchema,
      website: socialUrlSchema,
    })
    .optional(),
  username: z
    .string()
    .min(3)
    .max(20)
    .regex(/^[a-zA-Z0-9_-]+$/)
    .optional(),
});

export const setActivePathSchema = z.object({
  activePathId: objectIdSchema,
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type SetActivePathInput = z.infer<typeof setActivePathSchema>;