import { Types } from "mongoose";

export interface IUser {
  _id: Types.ObjectId;

  // Basic info
  username: string;
  email: string;
  passwordHash: string;
  avatarUrl?: string;

  // Role & Academy
  role: "student" | "instructor" | "owner";
  academyId: Types.ObjectId;

  // Sorting Hat / Learning path
  house:
    | "intro-computers"
    | "frontend"
    | "backend"
    | "fullstack"
    | "cs-fundamentals"
    | "nextjs";

  // Rank system
  rank: "crasher" | "glitcher" | "debugger" | "builder" | "architect";

  // XP & Progress
  xp: number;
  currentFloor: number;
  completedFloors: number[];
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