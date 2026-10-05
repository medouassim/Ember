import mongoose, { Schema, Document } from "mongoose";
import { IWrittenSubmission } from "../types/models/writtenSubmission.js";

export interface IWrittenSubmissionDocument extends IWrittenSubmission, Document {}

const WrittenSubmissionSchema = new Schema<IWrittenSubmissionDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    academyId: { type: Schema.Types.ObjectId, ref: "Academy", required: true },
    lessonId: { type: Schema.Types.ObjectId, ref: "Lesson", required: true },
    status: { type: String, enum: ["pending", "evaluated"], required: true, default: "pending" },
    answers: [
      {
        _id: false,
        questionId: { type: Schema.Types.ObjectId, required: true },
        text: { type: String, required: true },
      },
    ],
    results: [
      {
        _id: false,
        questionId: { type: Schema.Types.ObjectId, required: true },
        prompt: { type: String, required: true },
        referenceAnswer: { type: String },
        score: { type: Number, required: true, min: 0, max: 1 },
        keyPoints: [
          {
            _id: false,
            text: { type: String, required: true },
            status: { type: String, enum: ["covered", "partial", "missed"], required: true },
            evidence: { type: String },
          },
        ],
        feedback: { type: String, required: true },
      },
    ],
    score: { type: Number, min: 0, max: 100 },
    aiModel: { type: String },
  },
  { timestamps: true }
);

// One scored attempt per student per lesson — the insert of the pending
// document is the atomic claim on it.
WrittenSubmissionSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

const WrittenSubmission = mongoose.model<IWrittenSubmissionDocument>(
  "WrittenSubmission",
  WrittenSubmissionSchema
);
export default WrittenSubmission;
