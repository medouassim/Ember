import mongoose, { Schema, Document } from "mongoose";
import { IProgress } from "../types/models/progress.js";

export interface IProgressDocument extends IProgress, Document {}

const ProgressSchema = new Schema<IProgressDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    lessonId: {
      type: Schema.Types.ObjectId,
      ref: "Lesson",
      required: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    hintsUsed: {
      type: Number,
      default: 0,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    score: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    // No default on purpose: an absent bestScore marks a record that predates
    // it, so lessonCompletion can fall back to that record's score.
    bestScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    needsReview: {
      type: Boolean,
      default: false,
    },
    reviewAt: {
      type: Date,
    },
    completedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Prevent duplicate progress entries for same user + lesson
ProgressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

const Progress = mongoose.model<IProgressDocument>("Progress", ProgressSchema);
export default Progress;