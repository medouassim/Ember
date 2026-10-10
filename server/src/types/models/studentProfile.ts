import { Types } from "mongoose";

export type StudentRank =
  | "crasher"
  | "glitcher"
  | "debugger"
  | "builder"
  | "architect";

/**
 * Student learning state, split out of User so instructors and owners don't
 * carry fields they never use. One profile per student, created alongside the
 * User at registration.
 */
export interface IStudentProfile {
  _id: Types.ObjectId;

  userId: Types.ObjectId;
  academyId: Types.ObjectId;

  // Sorting Hat / Learning paths — every Path the student has ever
  // enrolled in, and which one the dashboard is currently showing
  enrolledPaths: Types.ObjectId[];
  activePathId: Types.ObjectId | null;

  // Rank system
  rank: StudentRank;

  // XP & Progress
  xp: number;
  // Floor progress is derived from completedLessons + the path's floors.
  completedLessons: Types.ObjectId[];

  // Dueling Club
  duelRecord: {
    wins: number;
    losses: number;
    streak: number;
  };

  // Pomodoro
  pomodoroStreak: number;
  totalPomodoroSessions: number;
  lastPomodoroDate?: Date;

  // Memory refresher
  lastReviewDate?: Date;

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}
