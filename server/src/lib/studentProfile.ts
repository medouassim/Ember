import type { Types } from "mongoose";
import StudentProfile from "../models/StudentProfile.js";
import type { IStudentProfile } from "../types/models/studentProfile.js";

/**
 * Loads the StudentProfile for a user, or null when they don't have one.
 *
 * Only students have profiles — instructors and owners deliberately get none,
 * so a null here is the normal case for them rather than missing data.
 */
export async function getStudentProfileFor(user: {
  _id: Types.ObjectId;
  role: string;
}): Promise<IStudentProfile | null> {
  if (user.role !== "student") return null;

  return StudentProfile.findOne({
    userId: user._id,
  }).lean<IStudentProfile | null>();
}
