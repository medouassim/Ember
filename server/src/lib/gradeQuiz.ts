/**
 * Pure quiz grading — no DB access, so it can be unit-tested in isolation.
 *
 * Per question with C correct choices:
 *   score = max(0, (correctSelected − wrongSelected) / C)
 * Quiz score = round(average question score × 100). Unanswered questions
 * score 0. Duplicate choice IDs within an answer count once.
 */

type Id = { toString(): string };

export interface GradableQuiz {
  questions: {
    _id: Id;
    choices: { _id: Id; isCorrect: boolean }[];
    explanation?: string;
  }[];
}

export interface QuizAnswer {
  questionId: string;
  selectedChoiceIds: string[];
}

export interface QuestionResult {
  questionId: string;
  selectedChoiceIds: string[];
  correctChoiceIds: string[];
  // 0–1, rounded to 2 decimals for display; the quiz score uses the raw value.
  score: number;
  explanation?: string;
}

export type GradeQuizResult =
  | { ok: true; score: number; results: QuestionResult[] }
  | { ok: false; error: string };

export function gradeQuiz(quiz: GradableQuiz, answers: QuizAnswer[]): GradeQuizResult {
  const questionsById = new Map(quiz.questions.map((q) => [q._id.toString(), q]));

  // Validate every answer up front: unknown IDs are a client error, not a 0.
  const selectionsByQuestion = new Map<string, Set<string>>();
  for (const answer of answers) {
    const question = questionsById.get(answer.questionId);
    if (!question) {
      return { ok: false, error: `Unknown question ID: ${answer.questionId}` };
    }
    if (selectionsByQuestion.has(answer.questionId)) {
      return { ok: false, error: `Question answered more than once: ${answer.questionId}` };
    }

    const choiceIds = new Set(question.choices.map((c) => c._id.toString()));
    const selected = new Set(answer.selectedChoiceIds);
    for (const choiceId of selected) {
      if (!choiceIds.has(choiceId)) {
        return { ok: false, error: `Unknown choice ID: ${choiceId}` };
      }
    }
    selectionsByQuestion.set(answer.questionId, selected);
  }

  let rawTotal = 0;
  const results: QuestionResult[] = quiz.questions.map((question) => {
    const questionId = question._id.toString();
    const selected = selectionsByQuestion.get(questionId) ?? new Set<string>();
    const correctChoiceIds = question.choices
      .filter((c) => c.isCorrect)
      .map((c) => c._id.toString());
    const correctSet = new Set(correctChoiceIds);

    let correctSelected = 0;
    let wrongSelected = 0;
    for (const choiceId of selected) {
      if (correctSet.has(choiceId)) correctSelected++;
      else wrongSelected++;
    }

    // Validation guarantees ≥1 correct choice; guard anyway against bad data.
    const raw = correctSet.size === 0
      ? 0
      : Math.max(0, (correctSelected - wrongSelected) / correctSet.size);
    rawTotal += raw;

    return {
      questionId,
      selectedChoiceIds: [...selected],
      correctChoiceIds,
      score: Math.round(raw * 100) / 100,
      ...(question.explanation ? { explanation: question.explanation } : {}),
    };
  });

  const score = quiz.questions.length === 0
    ? 0
    : Math.round((rawTotal / quiz.questions.length) * 100);

  return { ok: true, score, results };
}
