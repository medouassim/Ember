// Quiz types and client-side mirrors of the server rules in
// server/src/validation/instructor.ts — keep the limits in sync.

export const QUIZ_LIMITS = {
  maxQuestions: 30,
  minChoices: 2,
  maxChoices: 8,
  promptMax: 1000,
  choiceMax: 300,
  explanationMax: 2000,
} as const;

// ── Shapes returned by the API ──────────────────────────────────────

// Instructors receive the full answer key.
export type InstructorQuiz = {
  questions: {
    _id: string;
    prompt: string;
    explanation?: string;
    choices: { _id: string; text: string; isCorrect: boolean }[];
  }[];
};

// Students receive no answer key — only whether to allow multiple picks.
export type StudentQuizQuestion = {
  _id: string;
  prompt: string;
  multiple: boolean;
  choices: { _id: string; text: string }[];
};

export type QuizQuestionResult = {
  questionId: string;
  selectedChoiceIds: string[];
  correctChoiceIds: string[];
  score: number; // 0–1
  explanation?: string;
};

export type QuizSubmitResult = {
  score: number;
  bestScore: number;
  xpAwarded: number;
  results: QuizQuestionResult[];
  totalXp: number;
  rankUp: string | null;
  alreadyCompleted: boolean;
};

// ── Editor drafts ───────────────────────────────────────────────────

// `id` is the server _id of an existing question/choice. It's sent back on
// update so the server keeps IDs stable; new drafts have none.
export type QuizChoiceDraft = { key: string; id?: string; text: string; isCorrect: boolean };
export type QuizQuestionDraft = {
  key: string;
  id?: string;
  prompt: string;
  explanation: string;
  choices: QuizChoiceDraft[];
};

let keyCounter = 0;
export function newDraftKey(): string {
  keyCounter += 1;
  return `draft-${keyCounter}`;
}

export function newChoiceDraft(): QuizChoiceDraft {
  return { key: newDraftKey(), text: "", isCorrect: false };
}

export function newQuestionDraft(): QuizQuestionDraft {
  return {
    key: newDraftKey(),
    prompt: "",
    explanation: "",
    choices: [newChoiceDraft(), newChoiceDraft()],
  };
}

export function toQuestionDrafts(quiz?: InstructorQuiz): QuizQuestionDraft[] {
  return (quiz?.questions ?? []).map((q) => ({
    key: newDraftKey(),
    id: q._id,
    prompt: q.prompt,
    explanation: q.explanation ?? "",
    choices: q.choices.map((c) => ({ key: newDraftKey(), id: c._id, text: c.text, isCorrect: c.isCorrect })),
  }));
}

export function toQuizPayload(drafts: QuizQuestionDraft[]) {
  return {
    questions: drafts.map((q) => ({
      ...(q.id ? { _id: q.id } : {}),
      prompt: q.prompt.trim(),
      choices: q.choices.map((c) => ({
        ...(c.id ? { _id: c.id } : {}),
        text: c.text.trim(),
        isCorrect: c.isCorrect,
      })),
      ...(q.explanation.trim() ? { explanation: q.explanation.trim() } : {}),
    })),
  };
}

export type QuizValidation = {
  quizError: string | null;
  // Keyed by QuizQuestionDraft.key
  questionErrors: Record<string, string[]>;
  valid: boolean;
};

export function validateQuizDrafts(drafts: QuizQuestionDraft[]): QuizValidation {
  let quizError: string | null = null;
  if (drafts.length === 0) quizError = "Add at least 1 question.";
  else if (drafts.length > QUIZ_LIMITS.maxQuestions)
    quizError = `A checkpoint can have at most ${QUIZ_LIMITS.maxQuestions} questions.`;

  const questionErrors: Record<string, string[]> = {};
  for (const q of drafts) {
    const errors: string[] = [];
    if (!q.prompt.trim()) errors.push("Write a question prompt.");
    else if (q.prompt.trim().length > QUIZ_LIMITS.promptMax)
      errors.push(`Prompt must be at most ${QUIZ_LIMITS.promptMax} characters.`);

    if (q.choices.length < QUIZ_LIMITS.minChoices)
      errors.push(`Add at least ${QUIZ_LIMITS.minChoices} choices.`);
    if (q.choices.length > QUIZ_LIMITS.maxChoices)
      errors.push(`A question can have at most ${QUIZ_LIMITS.maxChoices} choices.`);
    if (q.choices.some((c) => !c.text.trim())) errors.push("Every choice needs text.");
    if (q.choices.some((c) => c.text.trim().length > QUIZ_LIMITS.choiceMax))
      errors.push(`Choices must be at most ${QUIZ_LIMITS.choiceMax} characters.`);
    if (!q.choices.some((c) => c.isCorrect)) errors.push("Mark at least one choice as correct.");

    if (q.explanation.trim().length > QUIZ_LIMITS.explanationMax)
      errors.push(`Explanation must be at most ${QUIZ_LIMITS.explanationMax} characters.`);

    if (errors.length > 0) questionErrors[q.key] = errors;
  }

  return {
    quizError,
    questionErrors,
    valid: quizError === null && Object.keys(questionErrors).length === 0,
  };
}
