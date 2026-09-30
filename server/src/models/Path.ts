import mongoose, { Schema, Document } from "mongoose";
import { IPath } from "../types/models/path.js";

export interface IPathDocument extends IPath, Document {}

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
