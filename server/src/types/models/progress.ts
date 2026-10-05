import { Types } from "mongoose";

export interface IProgress {
  userId: Types.ObjectId;
  lessonId: Types.ObjectId;
  completed: boolean;
  hintsUsed: number;
  attempts: number;
  score: number;
  // Highest quiz score ever reached; quiz XP is paid out on improvements to it.
  bestScore?: number;
  completedAt?: Date;
  needsReview?: boolean;
  reviewAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}