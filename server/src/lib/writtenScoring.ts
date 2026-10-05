// Pure helpers for written lessons — no DB or network access.

export type KeyPointStatus = "covered" | "partial" | "missed";

const STATUS_POINTS: Record<KeyPointStatus, number> = {
  covered: 1,
  partial: 0.5,
  missed: 0,
};

/**
 * Per question: sum of key point points (covered 1, partial 0.5, missed 0)
 * divided by the number of key points. Lesson score: round(average × 100).
 */
export function scoreWritten(results: { keyPoints: { status: KeyPointStatus }[] }[]): {
  score: number;
  questionScores: number[];
} {
  const questionScores = results.map(({ keyPoints }) =>
    keyPoints.length === 0
      ? 0
      : keyPoints.reduce((sum, kp) => sum + STATUS_POINTS[kp.status], 0) / keyPoints.length
  );

  const score =
    questionScores.length === 0
      ? 0
      : Math.round((questionScores.reduce((a, b) => a + b, 0) / questionScores.length) * 100);

  return { score, questionScores };
}

// NFKD + strip combining marks (accents, Arabic harakat, shadda, and the
// hamza that NFKD splits off alef variants, so أ/إ/آ all become ا) plus
// tatweel, then lowercase and collapse whitespace.
function normalizeForMatch(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\p{M}ـ]/gu, "")
    .toLowerCase()
    .replace(/\s+/gu, " ")
    .trim();
}

function tokenize(normalized: string): string[] {
  return normalized.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

const TOKEN_MATCH_THRESHOLD = 0.8;

/**
 * Checks that an evaluator's "evidence" really comes from the student's
 * answer: accepted when the normalized quote is a substring of the
 * normalized answer, or when ≥80% of the quote's tokens appear in it
 * (tolerates the model fixing punctuation or dropping a word).
 */
export function verifyEvidence(answer: string, quote: string): boolean {
  const normQuote = normalizeForMatch(quote);
  if (!normQuote) return false;

  const normAnswer = normalizeForMatch(answer);
  if (normAnswer.includes(normQuote)) return true;

  const quoteTokens = tokenize(normQuote);
  if (quoteTokens.length === 0) return false;

  const answerTokens = new Set(tokenize(normAnswer));
  const found = quoteTokens.filter((t) => answerTokens.has(t)).length;
  return found / quoteTokens.length >= TOKEN_MATCH_THRESHOLD;
}
