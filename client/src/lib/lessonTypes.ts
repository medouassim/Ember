// Display labels for lesson types. The stored enum value stays "quiz" (API,
// DB, Zod, identifiers); only what users read says "Checkpoint".
export type LessonType = "theory" | "quiz" | "challenge";

export const LESSON_TYPE_LABELS: Record<LessonType, string> = {
  theory: "Theory",
  quiz: "Checkpoint",
  challenge: "Challenge",
};
