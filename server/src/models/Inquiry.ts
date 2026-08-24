import mongoose, { Schema, Document } from "mongoose";
import { IInquiry } from "../types/models/inquiry.js";

export interface IInquiryDocument extends IInquiry, Document {}

const InquirySchema = new Schema<IInquiryDocument>({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },
  phone: {
    type: String,
    trim: true,
  },
  academyName: {
    type: String,
    required: true,
    trim: true,
  },
  message: {
    type: String,
    trim: true,
  },
  status: {
    type: String,
    enum: ["new", "accepted", "rejected", "archived"],
    default: "new",
  },
  createdAcademyId: {
    type: Schema.Types.ObjectId,
    ref: "Academy",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Inquiry = mongoose.model<IInquiryDocument>("Inquiry", InquirySchema);

export default Inquiry;
