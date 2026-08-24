import mongoose, { Schema, Document } from "mongoose";
import { IPlatformAdmin } from "../types/models/platformAdmin.js";

export interface IPlatformAdminDocument extends IPlatformAdmin, Document {}

const PlatformAdminSchema = new Schema<IPlatformAdminDocument>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const PlatformAdmin = mongoose.model<IPlatformAdminDocument>(
  "PlatformAdmin",
  PlatformAdminSchema,
);
export default PlatformAdmin;
