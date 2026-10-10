import mongoose, { Schema, Document } from "mongoose";
import { ILesson } from "../types/models/lesson.js";

export interface ILessonDocument extends ILesson, Document {}

// Questions and choices keep their auto _id — those are the IDs students
// answer with on POST /lessons/:id/quiz/submit.
const QuizChoiceSchema = new Schema({
  text: { type: String, required: true },
  isCorrect: { type: Boolean, required: true, default: false },
});

const QuizQuestionSchema = new Schema({
  prompt: { type: String, required: true },
  choices: { type: [QuizChoiceSchema], required: true },
  explanation: { type: String },
});

const QuizSchema = new Schema(
  {
    questions: { type: [QuizQuestionSchema], required: true },
  },
  { _id: false }
);

// Question _ids are what students answer with on
// POST /lessons/:id/written/submit.
const WrittenQuestionSchema = new Schema({
  prompt: { type: String, required: true },
  keyPoints: { type: [String], required: true },
  referenceAnswer: { type: String },
});

const WrittenSchema = new Schema(
  {
    questions: { type: [WrittenQuestionSchema], required: true },
  },
  { _id: false }
);

const LessonSchema = new Schema<ILessonDocument>({
  title: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ["theory", "challenge", "quiz", "written"],
    required: true,
    default: "theory",
  },
  // An entry in this lesson's path's `floors`. Old documents may still
  // carry a numeric `floor` from before floors had ids (see migrateFloors).
  floorId: {
    type: Schema.Types.ObjectId,
    required: true,
  },
  // Server-managed position within the floor, contiguous from 1
  // (lib/lessonOrdering.ts). Instructors never set it directly.
  order: {
    type: Number,
    required: true,
  },
  xpReward: {
    type: Number,
    required: true,
    default: function () {
      if (this.type === "challenge") return 25;
      if (this.type === "written") return 25;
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
  pathId: {
    type: Schema.Types.ObjectId,
    ref: "Path",
    required: true,
    index: true,
  },
  content: {
    type: String,
    default: "",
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
  // Single-nested, so lessons without a quiz simply have no `quiz` key.
  quiz: {
    type: QuizSchema,
  },
  written: {
    type: WrittenSchema,
  },
  // Internal unique key, not MDX-related despite the name. Generated
  // server-side in createLesson from path slug + title and never changed
  // afterwards.
  mdxSlug: {
    type: String,
    required: true,
    // removed field-level unique — see compound index below
  },
}, { timestamps: true });

// Floor contents in order (progress, access checks, renumbering).
LessonSchema.index({ pathId: 1, floorId: 1, order: 1 });

// Each academy can have its own lesson slugs — no global collision
LessonSchema.index({ academyId: 1, mdxSlug: 1 }, { unique: true });

const Lesson = mongoose.model<ILessonDocument>("Lesson", LessonSchema);

export default Lesson;