import { Types } from "mongoose";

export interface IInquiry {
  _id: Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  academyName: string;
  message?: string;
  createdAt: Date;
}
