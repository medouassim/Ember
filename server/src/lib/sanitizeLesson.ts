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

// Students see only the prompt — keyPoints and referenceAnswer are the rubric.
export interface IStudentWrittenQuestion {
  _id: Types.ObjectId;
  prompt: string;
}

export type StudentLesson = Omit<ILesson, "quiz" | "written"> & {
  _id: Types.ObjectId;
  quiz?: { questions: IStudentQuizQuestion[] };
  written?: { questions: IStudentWrittenQuestion[] };
};

/**
 * Mongoose projection that drops every answer-key-bearing sub-document.
 * Use it on any query whose lessons can reach a non-instructor and only need
 * metadata (lists, progress, refreshers).
 */
export const ANSWER_KEY_FIELDS = "-quiz -written";

/**
 * Strips the answer key (isCorrect, explanation) from a lesson's quiz, and
 * the rubric (keyPoints, referenceAnswer) from its written questions.
 *
 * Questions and choices are rebuilt from an allow-list rather than having
 * fields deleted, so anything added to these schemas later stays hidden
 * from students until it's deliberately exposed here.
 */
export function sanitizeLessonForStudent(lesson: ILessonDocument): StudentLesson {
  const obj = lesson.toObject() as ILesson & { _id: Types.ObjectId };
  const { quiz, written, ...rest } = obj;

  return {
    ...rest,
    ...(written
      ? {
          written: {
            questions: written.questions.map((question) => ({
              _id: question._id,
              prompt: question.prompt,
            })),
          },
        }
      : {}),
    ...(quiz ? { quiz: sanitizeQuiz(quiz) } : {}),
  };
}

function sanitizeQuiz(quiz: NonNullable<ILesson["quiz"]>): { questions: IStudentQuizQuestion[] } {
  return {
    questions: quiz.questions.map((question) => ({
      _id: question._id,
      prompt: question.prompt,
      multiple: question.choices.filter((choice) => choice.isCorrect).length > 1,
      choices: question.choices.map((choice) => ({
        _id: choice._id,
        text: choice.text,
      })),
    })),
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
