export type StudentRank =
  | "crasher"
  | "glitcher"
  | "debugger"
  | "builder"
  | "architect";

/**
 * Student learning state, split out of User so instructors and owners don't
 * carry fields they never use. Mirrors the backend IStudentProfile.
 */
export type StudentProfile = {
  _id: string;
  userId: string;
  academyId: string;

  enrolledPaths: string[];
  activePathId: string | null;

  rank: StudentRank;

  xp: number;
  currentFloor: number;
  completedFloors: number[];
  completedLessons: string[];

  duelRecord: {
    wins: number;
    losses: number;
    streak: number;
  };

  pomodoroStreak: number;
  totalPomodoroSessions: number;
  lastPomodoroDate?: string;
  lastReviewDate?: string;

  createdAt: string;
  updatedAt: string;
};
