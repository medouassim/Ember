import mongoose, { Schema, Document } from "mongoose";
import { ILesson } from "../types/models/lesson.js";

export interface ILessonDocument extends ILesson, Document {}

const LessonSchema = new Schema<ILessonDocument>({
  title: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ["theory", "challenge", "quiz"],
    required: true,
    default: "theory",
  },
  floor: {
    type: Number,
    required: true,
  },
  order: {
    type: Number,
    required: true,
  },
  xpReward: {
    type: Number,
    required: true,
    default: function () {
      if (this.type === "challenge") return 25;
      if (this.type === "quiz") return 15;
      return 10;
    },
  },
  academyId: {
    type: Schema.Types.ObjectId,
    ref: "Academy",
    required: true,
    index: true,
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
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
  },
  challenge: {
    prompt: { type: String },
    testCases: [
      {
        input: { type: String },
        expectedOutput: { type: String },
      },
    ],
  },
  mdxSlug: {
    type: String,
    required: true,
    // removed field-level unique — see compound index below
  },
}, { timestamps: true });

// Each academy can have its own lesson slugs — no global collision
LessonSchema.index({ academyId: 1, mdxSlug: 1 }, { unique: true });

const Lesson = mongoose.model<ILessonDocument>("Lesson", LessonSchema);

export default Lesson;