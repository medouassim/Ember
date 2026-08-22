import { z } from "zod/v4";

// Mongo ObjectId — 24 hex characters
export const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ID");
