// Display labels for lesson types. Stored enum values stay as they are
// ("quiz", "written" — API, DB, Zod, identifiers); only what users read
// changes. "challenge" is legacy: no longer creatable, still rendered.
export type LessonType = "theory" | "quiz" | "challenge" | "written";

export const LESSON_TYPE_LABELS: Record<LessonType, string> = {
  theory: "Theory",
  quiz: "Checkpoint",
  challenge: "Challenge",
  written: "One-to-one",
};

// What instructors can pick when creating or editing a lesson.
export const CREATABLE_LESSON_TYPES = ["theory", "quiz", "written"] as const;
export type CreatableLessonType = (typeof CREATABLE_LESSON_TYPES)[number];
