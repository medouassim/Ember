import { Types } from "mongoose";

export interface IInquiry {
  _id: Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  academyName: string;
  message?: string;
  status: "new" | "accepted" | "rejected" | "archived";
  // Set once acceptInquiry creates the academy — doubles as the
  // idempotency guard against double-accepting the same inquiry.
  createdAcademyId?: Types.ObjectId;
  createdAt: Date;
}
