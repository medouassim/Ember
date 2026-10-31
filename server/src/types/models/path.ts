import { Types } from "mongoose";

// A floor's position in Path.floors is its order. Lessons point at a floor
// by _id (Lesson.floorId), so floors can be renamed and reordered freely.
export interface IFloor {
  _id: Types.ObjectId;
  name: string;
  description?: string;
}

export interface IPath {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  academyId: Types.ObjectId;
  description: string;
  accentColor: string;
  goldColor: string;
  lightColor: string;
  // Topic tags shown on the path card, e.g. ["HTML", "CSS", "JavaScript"].
  tags: string[];
  // Optional card label and watermark icon (lucide name from the allowlist).
  label: string;
  icon: string;
  floors: IFloor[];
  // % of the previous floor a student must complete to unlock the next one:
  // 100 strict, 70 flexible, 0 open. Gates between floors only.
  unlockThreshold: number;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
