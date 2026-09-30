import { Types } from "mongoose";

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
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
