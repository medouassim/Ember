// One-to-one ("written") lesson types and client-side mirrors of the server
// rules in server/src/validation/instructor.ts and validation/lesson.ts —
// keep the limits in sync.
import { newDraftKey } from "@/lib/quiz";

export const WRITTEN_LIMITS = {
  maxQuestions: 15,
  promptMax: 500,
  minKeyPoints: 1,
  maxKeyPoints: 8,
  keyPointMax: 200,
  referenceMax: 1500,
  answerMax: 2000,
} as const;

// ── Shapes returned by the API ──────────────────────────────────────

// Instructors receive the full rubric.
export type InstructorWritten = {
  questions: {
    _id: string;
    prompt: string;
    keyPoints: string[];
    referenceAnswer?: string;
  }[];
};

// Students receive only the prompt until they've submitted.
export type StudentWrittenQuestion = { _id: string; prompt: string };

export type KeyPointStatus = "covered" | "partial" | "missed";

export type WrittenReviewQuestion = {
  questionId: string;
  prompt: string;
  answer: string;
  score: number; // 0–1
  keyPoints: { text: string; status: KeyPointStatus; evidence?: string }[];
  feedback: string;
  referenceAnswer: string | null;
};

// POST /lessons/:id/written/submit
export type WrittenSubmitResult = {
  score: number;
  xpAwarded: number;
  totalXp: number;
  rankUp: string | null;
  alreadyCompleted: boolean;
  results: WrittenReviewQuestion[];
};

// GET /lessons/:id/written/result
export type WrittenResult = {
  score: number;
  submittedAt: string;
  results: WrittenReviewQuestion[];
  completionRepaired: boolean;
  xpAwarded: number;
};

// ── Editor drafts ───────────────────────────────────────────────────

export type KeyPointDraft = { key: string; text: string };
export type WrittenQuestionDraft = {
  key: string;
  // Server _id of an existing question, sent back so IDs stay stable.
  id?: string;
  prompt: string;
  keyPoints: KeyPointDraft[];
  referenceAnswer: string;
};

export function newKeyPointDraft(): KeyPointDraft {
  return { key: newDraftKey(), text: "" };
}

export function newWrittenQuestionDraft(): WrittenQuestionDraft {
  return { key: newDraftKey(), prompt: "", keyPoints: [newKeyPointDraft()], referenceAnswer: "" };
}

export function toWrittenDrafts(written?: InstructorWritten): WrittenQuestionDraft[] {
  return (written?.questions ?? []).map((q) => ({
    key: newDraftKey(),
    id: q._id,
    prompt: q.prompt,
    keyPoints: q.keyPoints.map((text) => ({ key: newDraftKey(), text })),
    referenceAnswer: q.referenceAnswer ?? "",
  }));
}

export function toWrittenPayload(drafts: WrittenQuestionDraft[]) {
  return {
    questions: drafts.map((q) => ({
      ...(q.id ? { _id: q.id } : {}),
      prompt: q.prompt.trim(),
      keyPoints: q.keyPoints.map((kp) => kp.text.trim()),
      ...(q.referenceAnswer.trim() ? { referenceAnswer: q.referenceAnswer.trim() } : {}),
    })),
  };
}

export type WrittenValidation = {
  writtenError: string | null;
  // Keyed by WrittenQuestionDraft.key
  questionErrors: Record<string, string[]>;
  valid: boolean;
};

export function validateWrittenDrafts(drafts: WrittenQuestionDraft[]): WrittenValidation {
  let writtenError: string | null = null;
  if (drafts.length === 0) writtenError = "Add at least 1 question.";
  else if (drafts.length > WRITTEN_LIMITS.maxQuestions)
    writtenError = `A one-to-one lesson can have at most ${WRITTEN_LIMITS.maxQuestions} questions.`;

  const questionErrors: Record<string, string[]> = {};
  for (const q of drafts) {
    const errors: string[] = [];
    if (!q.prompt.trim()) errors.push("Write a question prompt.");
    else if (q.prompt.trim().length > WRITTEN_LIMITS.promptMax)
      errors.push(`Prompt must be at most ${WRITTEN_LIMITS.promptMax} characters.`);

    if (q.keyPoints.length < WRITTEN_LIMITS.minKeyPoints) errors.push("Add at least 1 key point.");
    if (q.keyPoints.length > WRITTEN_LIMITS.maxKeyPoints)
      errors.push(`A question can have at most ${WRITTEN_LIMITS.maxKeyPoints} key points.`);
    if (q.keyPoints.some((kp) => !kp.text.trim())) errors.push("Every key point needs text.");
    if (q.keyPoints.some((kp) => kp.text.trim().length > WRITTEN_LIMITS.keyPointMax))
      errors.push(`Key points must be at most ${WRITTEN_LIMITS.keyPointMax} characters.`);

    if (q.referenceAnswer.trim().length > WRITTEN_LIMITS.referenceMax)
      errors.push(`Reference answer must be at most ${WRITTEN_LIMITS.referenceMax} characters.`);

    if (errors.length > 0) questionErrors[q.key] = errors;
  }

  return {
    writtenError,
    questionErrors,
    valid: writtenError === null && Object.keys(questionErrors).length === 0,
  };
}

// ── Student answer drafts (localStorage) ────────────────────────────

export type WrittenAnswerDraft = { answers: Record<string, string>; step: number };

function draftKey(userId: string, lessonId: string): string {
  return `cood:written-draft:${userId}:${lessonId}`;
}

// Storage can be unavailable (private mode, blocked site data) — every
// access is guarded and a failure just means no draft.
export function loadAnswerDraft(userId: string, lessonId: string): WrittenAnswerDraft | null {
  try {
    const raw = window.localStorage.getItem(draftKey(userId, lessonId));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "answers" in parsed &&
      typeof parsed.answers === "object" &&
      parsed.answers !== null
    ) {
      const answers: Record<string, string> = {};
      for (const [id, text] of Object.entries(parsed.answers)) {
        if (typeof text === "string") answers[id] = text;
      }
      const step = "step" in parsed && typeof parsed.step === "number" ? parsed.step : 0;
      return { answers, step };
    }
  } catch {
    // ignore unreadable drafts
  }
  return null;
}

export function saveAnswerDraft(userId: string, lessonId: string, draft: WrittenAnswerDraft): void {
  try {
    window.localStorage.setItem(draftKey(userId, lessonId), JSON.stringify(draft));
  } catch {
    // best effort
  }
}

export function clearAnswerDraft(userId: string, lessonId: string): void {
  try {
    window.localStorage.removeItem(draftKey(userId, lessonId));
  } catch {
    // best effort
  }
}
