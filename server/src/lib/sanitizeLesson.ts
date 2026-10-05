import type { Types } from "mongoose";
import type { ILessonDocument } from "../models/Lesson.js";
import type { ILesson } from "../types/models/lesson.js";

export interface IStudentQuizChoice {
  _id: Types.ObjectId;
  text: string;
}

export interface IStudentQuizQuestion {
  _id: Types.ObjectId;
  prompt: string;
  // True when more than one choice is correct (checkboxes vs. radios). This
  // is the only answer-key information a student ever receives.
  multiple: boolean;
  choices: IStudentQuizChoice[];
}

export type StudentLesson = Omit<ILesson, "quiz"> & {
  _id: Types.ObjectId;
  quiz?: { questions: IStudentQuizQuestion[] };
};

/**
 * Strips the answer key (isCorrect, explanation) from a lesson's quiz.
 *
 * Questions and choices are rebuilt from an allow-list rather than having
 * fields deleted, so anything added to the quiz schema later stays hidden
 * from students until it's deliberately exposed here.
 */
export function sanitizeLessonForStudent(lesson: ILessonDocument): StudentLesson {
  const obj = lesson.toObject() as ILesson & { _id: Types.ObjectId };
  const { quiz, ...rest } = obj;
  if (!quiz) return rest;

  return {
    ...rest,
    quiz: {
      questions: quiz.questions.map((question) => ({
        _id: question._id,
        prompt: question.prompt,
        multiple: question.choices.filter((choice) => choice.isCorrect).length > 1,
        choices: question.choices.map((choice) => ({
          _id: choice._id,
          text: choice.text,
        })),
      })),
    },
  };
}

/**
 * Only instructors (already scoped to their own academy by the lesson query)
 * see the answer key. Students and owners get the sanitized lesson.
 */
export function lessonForViewer(
  lesson: ILessonDocument,
  user: { role: string } | undefined
): ILessonDocument | StudentLesson {
  return user?.role === "instructor" ? lesson : sanitizeLessonForStudent(lesson);
}
