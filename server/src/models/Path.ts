import mongoose, { Schema, Document } from "mongoose";
import { IPath } from "../types/models/path.js";

export interface IPathDocument extends IPath, Document {}

// 100 = strict: every lesson of a floor before the next one opens.
export const DEFAULT_UNLOCK_THRESHOLD = 100;
export const DEFAULT_FLOOR_NAME = "Floor 1";

const FloorSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  description: { type: String, trim: true, maxlength: 300 },
});

const PathSchema = new Schema<IPathDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      // removed field-level unique — see compound index below
    },
    academyId: {
      type: Schema.Types.ObjectId,
      ref: "Academy",
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
    },
    accentColor: {
      type: String,
      required: true,
    },
    goldColor: {
      type: String,
      required: true,
    },
    lightColor: {
      type: String,
      required: true,
    },
    // Topic tags rendered on the path card. Replaces the old hardcoded
    // per-slug flavor map, so every academy's paths carry their own.
    tags: {
      type: [String],
      default: [],
    },
    // Optional card label and watermark icon (an allowlisted lucide name).
    // Both empty by default: the card then shows neither.
    label: {
      type: String,
      trim: true,
      maxlength: 40,
      default: "",
    },
    icon: {
      type: String,
      default: "",
    },
    // Ordered: array position is the floor's order. No schema default on
    // purpose — a default would invent a fresh floor _id for every
    // pre-migration document on read. createPath sets the first floor.
    floors: {
      type: [FloorSchema],
      validate: {
        validator: (floors: unknown[]) => floors.length >= 1,
        message: "A path needs at least one floor",
      },
    },
    unlockThreshold: {
      type: Number,
      min: 0,
      max: 100,
      default: DEFAULT_UNLOCK_THRESHOLD,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

// Each academy can have its own path slugs — no global collision
PathSchema.index({ academyId: 1, slug: 1 }, { unique: true });

const Path = mongoose.model<IPathDocument>("Path", PathSchema);

export default Path;
