import mongoose, { Schema, Document, Types } from "mongoose";
import { IUser } from "../types/models/user.js";

export interface IUserDocument extends IUser, Document {}

const UserSchema = new Schema<IUserDocument>(
  {
    // Basic info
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
    avatarUrl: {
      type: String,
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

    // Sorting Hat / Learning path
    house: {
      type: String,
      enum: [
        "intro-computers",
        "frontend",
        "backend",
        "fullstack",
        "cs-fundamentals",
        "nextjs",
      ],
      default: null,
    },

    // Rank system
    rank: {
      type: String,
      enum: ["crasher", "glitcher", "debugger", "builder", "architect"],
      default: "crasher",
    },

    // XP & Progress
    xp: {
      type: Number,
      default: 0,
    },
    currentFloor: {
      type: Number,
      default: 0,
    },
    completedFloors: {
      type: [Number],
      default: [],
    },
    completedLessons: {
      type: [Schema.Types.ObjectId],
      default: [],
    },

    // Dueling Club
    duelRecord: {
      wins: { type: Number, default: 0 },
      losses: { type: Number, default: 0 },
      streak: { type: Number, default: 0 },
    },

    // Pomodoro
    pomodoroStreak: {
      type: Number,
      default: 0,
    },
    totalPomodoroSessions: {
      type: Number,
      default: 0,
    },
    lastPomodoroDate: {
      type: Date,
    },

    // Memory refresher
    lastReviewDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model<IUserDocument>("User", UserSchema);
export default User;