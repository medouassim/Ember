import { Types } from "mongoose";

export interface ILesson {
  floor: number;
  order: number;
  title: string;
  type: "theory" | "challenge" | "quiz";
  xpReward: number;
  academyId: Types.ObjectId;
  createdBy: Types.ObjectId;
  house: "intro-computers" | "frontend" | "backend" | "fullstack" | "cs-fundamentals" | "nextjs";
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