import { Types } from "mongoose";

export interface IProgress {
  userId: Types.ObjectId;
  lessonId: Types.ObjectId;
  completed: boolean;
  hintsUsed: number;
  attempts: number;
  score: number;
  lastReviewed?: Date;
  completedAt?: Date;
  needsReview?: boolean;
  reviewAt?: Date;
  createdAt: Date;
  updatedAt: Date;

}