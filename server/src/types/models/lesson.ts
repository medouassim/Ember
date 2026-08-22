import { Types } from "mongoose";

export interface ILesson {
  floor: number;
  order: number;
  title: string;
  type: "theory" | "challenge" | "quiz";
  xpReward: number;
  academyId: Types.ObjectId;
  createdBy: Types.ObjectId;
  pathId: Types.ObjectId;
  content?: string;
  challenge?: {
    prompt: string;
    testCases: {
      input?: string;
      expectedOutput: string;
    }[];
  };
  mdxSlug: string;
  createdAt: Date;
  updatedAt: Date;
}