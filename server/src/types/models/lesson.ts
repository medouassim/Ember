import { Types } from "mongoose";

export interface IQuizChoice {
  _id: Types.ObjectId;
  text: string;
  isCorrect: boolean;
}

export interface IQuizQuestion {
  _id: Types.ObjectId;
  prompt: string;
  choices: IQuizChoice[];
  explanation?: string;
}

// Single vs. multi-answer is derived from how many choices are correct —
// there is deliberately no separate question type field.
export interface IQuiz {
  questions: IQuizQuestion[];
}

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
  quiz?: IQuiz;
  mdxSlug: string;
  createdAt: Date;
  updatedAt: Date;
}