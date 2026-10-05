import { Types } from "mongoose";

export type KeyPointStatus = "covered" | "partial" | "missed";

export interface IWrittenKeyPointResult {
  text: string;
  status: KeyPointStatus;
  // Verbatim quote from the student's answer; only for covered/partial.
  evidence?: string;
}

export interface IWrittenQuestionResult {
  questionId: Types.ObjectId;
  // Snapshots taken at grading time, so later edits to (or removal of) the
  // question don't change what the student's review shows.
  prompt: string;
  referenceAnswer?: string;
  score: number; // 0–1
  keyPoints: IWrittenKeyPointResult[];
  feedback: string;
}

export interface IWrittenSubmission {
  userId: Types.ObjectId;
  academyId: Types.ObjectId;
  lessonId: Types.ObjectId;
  // "pending" doubles as the claim on the single scored attempt while the
  // evaluator runs; it's deleted again if evaluation fails.
  status: "pending" | "evaluated";
  answers: { questionId: Types.ObjectId; text: string }[];
  results: IWrittenQuestionResult[];
  score?: number; // 0–100
  // Named aiModel, not model: a `model` path would shadow Document#model().
  aiModel?: string;
  createdAt: Date;
  updatedAt: Date;
}
