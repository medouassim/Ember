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

// Written questions are graded by an AI evaluator against keyPoints only.
// keyPoints and referenceAnswer are the rubric — never sent to students
// before their (single) scored attempt.
export interface IWrittenQuestion {
  _id: Types.ObjectId;
  prompt: string;
  keyPoints: string[];
  referenceAnswer?: string;
}

export interface IWritten {
  questions: IWrittenQuestion[];
}

export interface ILesson {
  // Entry in the lesson's path's `floors`.
  floorId: Types.ObjectId;
  // Server-managed position within the floor, contiguous from 1.
  order: number;
  title: string;
  type: "theory" | "challenge" | "quiz" | "written";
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
  written?: IWritten;
  mdxSlug: string;
  createdAt: Date;
  updatedAt: Date;
}