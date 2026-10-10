import { z } from "zod/v4";
import { objectIdSchema } from "./common.js";

export const MAX_QUIZ_QUESTIONS = 30;

// Optional _id on questions/choices: on update, an ID matching an existing
// item keeps it stable; anything else gets a new ID (see lib/subdocIds.ts).
const quizChoiceSchema = z.object({
  _id: objectIdSchema.optional(),
  text: z.string().trim().min(1).max(300),
  isCorrect: z.boolean(),
});

// Single vs. multi-answer is derived from the number of correct choices.
const quizQuestionSchema = z.object({
  _id: objectIdSchema.optional(),
  prompt: z.string().trim().min(1).max(1000),
  choices: z
    .array(quizChoiceSchema)
    .min(2, "Each question needs at least 2 choices")
    .max(8, "Each question can have at most 8 choices")
    .refine((choices) => choices.some((c) => c.isCorrect), {
      message: "Each question needs at least one correct choice",
    }),
  explanation: z.string().trim().max(2000).optional(),
});

export const quizSchema = z.object({
  questions: z
    .array(quizQuestionSchema)
    .min(1, "A checkpoint needs at least 1 question")
    .max(MAX_QUIZ_QUESTIONS, `A checkpoint can have at most ${MAX_QUIZ_QUESTIONS} questions`),
});

export const MAX_WRITTEN_QUESTIONS = 15;

// keyPoints are the rubric the AI evaluator grades against; referenceAnswer
// is shown to the student only after their scored attempt.
const writtenQuestionSchema = z.object({
  _id: objectIdSchema.optional(),
  prompt: z.string().trim().min(1).max(500),
  keyPoints: z
    .array(z.string().trim().min(1).max(200))
    .min(1, "Each written question needs at least 1 key point")
    .max(8, "Each written question can have at most 8 key points"),
  referenceAnswer: z.string().trim().max(1500).optional(),
});

export const writtenSchema = z.object({
  questions: z
    .array(writtenQuestionSchema)
    .min(1, "A written lesson needs at least 1 question")
    .max(MAX_WRITTEN_QUESTIONS, `A written lesson can have at most ${MAX_WRITTEN_QUESTIONS} questions`),
});

// Kept unrefined so updateLessonSchema can derive from it with .partial().
const lessonBaseSchema = z.object({
  title: z.string().min(3).max(100),
  type: z.enum(["theory", "quiz", "written"]),
  pathId: objectIdSchema,
  // Optional: defaults to the path's first floor. No `order` — position in
  // the floor is server-managed (appended at the end, reordered via
  // PUT /paths/:id/floors/:floorId/order).
  floorId: objectIdSchema.optional(),
  // No mdxSlug: it's generated server-side, and since Zod strips unknown keys
  // a client-supplied value never reaches create or update.
  xpReward: z.number().min(1).optional(),
  content: z.string().optional(),
  quiz: quizSchema.optional(),
  written: writtenSchema.optional(),
});

export const createLessonSchema = lessonBaseSchema
  .refine(
    (lesson) => lesson.type !== "quiz" || lesson.quiz !== undefined,
    { message: "A checkpoint lesson requires questions", path: ["quiz"] }
  )
  .refine(
    (lesson) => lesson.type !== "written" || lesson.written !== undefined,
    { message: "A written lesson requires questions", path: ["written"] }
  );

export const createInstructorSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(50, "Username must be at most 50 characters")
    .regex(/^[a-zA-Z0-9_-]+$/, "Username can only contain letters, numbers, underscores, and hyphens"),
  email: z
    .string()
    .email("Invalid email address")
    .max(255, "Email must be at most 255 characters"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password must be at most 100 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/\d/, "Password must contain at least one number")
    .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, "Password must contain at least one symbol"),
});

// Switching an existing lesson to type "quiz" without sending a quiz is
// rejected in updateLesson, since that depends on the stored document.
// pathId can't change on update: a lesson stays in its path (floorId moves
// it between that path's floors).
export const updateLessonSchema = lessonBaseSchema.omit({ pathId: true }).partial();

export type CreateLessonInput = z.infer<typeof createLessonSchema>;
export type UpdateLessonInput = z.infer<typeof updateLessonSchema>;
export type CreateInstructorInput = z.infer<typeof createInstructorSchema>;