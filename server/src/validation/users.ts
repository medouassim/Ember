import { z } from "zod/v4";
import { objectIdSchema } from "./common.js";

export const updateProfileSchema = z.object({
  // Enrolls in `pathId` (adds it to `enrolledPaths` if new) and makes it active.
  pathId: objectIdSchema.optional(),
  avatarUrl: z.string().url("Invalid URL").optional(),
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