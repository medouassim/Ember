import { Types } from "mongoose";

export interface ISocialLinks {
  instagram?: string;
  linkedin?: string;
  facebook?: string;
  twitter?: string;
  website?: string;
}

export interface IUser {
  _id: Types.ObjectId;

  // Basic info
  username: string;
  email: string;
  passwordHash: string;
  avatarUrl?: string;
  bio?: string;
  interests: string[];
  socialLinks?: ISocialLinks;

  // Role & Academy
  role: "student" | "instructor" | "owner";
  academyId: Types.ObjectId;

  // Student learning state (xp, rank, paths, floors, duels, pomodoro) lives on
  // IStudentProfile — see types/models/studentProfile.ts.

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}