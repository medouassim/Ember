import mongoose, { Schema, Document } from "mongoose";
import { IStudentProfile } from "../types/models/studentProfile.js";

export interface IStudentProfileDocument extends IStudentProfile, Document {}

const StudentProfileSchema = new Schema<IStudentProfileDocument>(
  {
    // One profile per student. `unique` here is global rather than
    // academy-scoped on purpose: a User already belongs to exactly one academy,
    // so the userId alone is enough to guarantee one profile per student.
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    // Denormalized from the User so leaderboards and per-academy aggregations
    // can filter without joining back through users.
    academyId: {
      type: Schema.Types.ObjectId,
      ref: "Academy",
      required: true,
      index: true,
    },

    // Sorting Hat / Learning paths
    enrolledPaths: {
      type: [Schema.Types.ObjectId],
      ref: "Path",
      default: [],
    },
    activePathId: {
      type: Schema.Types.ObjectId,
      ref: "Path",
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
    // No currentFloor / completedFloors: floor progress is derived from
    // completed lessons (lib/pathState.ts). Old documents may still have them.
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

// Leaderboards read "top students in this academy by XP" — this covers the
// filter and the sort in one index.
StudentProfileSchema.index({ academyId: 1, xp: -1 });

const StudentProfile = mongoose.model<IStudentProfileDocument>(
  "StudentProfile",
  StudentProfileSchema
);
export default StudentProfile;
