import mongoose, { Schema, Document, Types } from "mongoose";
import { IUser } from "../types/models/user.js";

export interface IUserDocument extends IUser, Document {}

const UserSchema = new Schema<IUserDocument>(
  {
    // Basic info
    // Uniqueness is per-academy, not global — see the compound indexes below.
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    avatarUrl: {
      type: String,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    interests: {
      type: [String],
      default: [],
    },
    socialLinks: {
      instagram: { type: String, trim: true },
      linkedin: { type: String, trim: true },
      facebook: { type: String, trim: true },
      twitter: { type: String, trim: true },
      website: { type: String, trim: true },
    },

    // Role & Academy
    role: {
      type: String,
      enum: ["student", "instructor", "owner"],
      default: "student",
    },
    academyId: {
      type: Schema.Types.ObjectId,
      ref: "Academy",
      required: true,
      index: true,
    },

    // Student learning state (xp, rank, paths, floors, duels, pomodoro) lives
    // on StudentProfile, keyed by userId — instructors and owners never had a
    // use for those fields.
  },
  {
    timestamps: true,
  }
);

// Users belong to exactly one academy and never cross over, so identity is
// scoped per-tenant: the same person can hold separate accounts on different
// academies with the same email/username. Mirrors Lesson's { academyId, mdxSlug }.
//
// NOTE: switching to these does NOT remove the old global `email_1` /
// `username_1` unique indexes from an existing database — Mongoose only adds.
// Run `npm run migrate:user-indexes` once per environment to drop them.
UserSchema.index({ academyId: 1, email: 1 }, { unique: true });
UserSchema.index({ academyId: 1, username: 1 }, { unique: true });

const User = mongoose.model<IUserDocument>("User", UserSchema);
export default User;