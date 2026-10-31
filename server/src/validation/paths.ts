import { z } from "zod/v4";
import { objectIdSchema } from "./common.js";
import { isHeroIconName } from "../utils/landingOptions.js";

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
  // A short line on the path card (e.g. "Harry Potter universe") and its
  // watermark icon, from the same lucide allowlist as the hero icons. Empty
  // means none.
  label: z.string().trim().max(40, "Card label is too long").optional(),
  icon: z
    .string()
    .refine((name) => name === "" || isHeroIconName(name), "Unknown icon")
    .optional(),
});

export const MAX_FLOORS = 50;

const floorSchema = z.object({
  // Existing floors are matched by _id and keep their identity; entries
  // without a known _id become new floors.
  _id: objectIdSchema.optional(),
  name: z.string().trim().min(1, "Floor name is required").max(60),
  description: z.string().trim().max(300).optional(),
});

// Creator-only path edit. The slug is fixed once created. `floors` is the
// full ordered list; a floor left out is removed (only if it has no lessons).
export const updatePathSchema = createPathSchema
  .omit({ slug: true })
  .partial()
  .extend({
    unlockThreshold: z.number().int().min(0).max(100).optional(),
    floors: z
      .array(floorSchema)
      .min(1, "A path needs at least one floor")
      .max(MAX_FLOORS, `A path can have at most ${MAX_FLOORS} floors`)
      .optional(),
  });

export const pathIdParamsSchema = z.object({ id: objectIdSchema });

export const floorOrderParamsSchema = z.object({ id: objectIdSchema, floorId: objectIdSchema });

export const floorOrderSchema = z.object({
  lessonIds: z.array(objectIdSchema).max(500),
});

export type CreatePathInput = z.infer<typeof createPathSchema>;
export type UpdatePathInput = z.infer<typeof updatePathSchema>;
