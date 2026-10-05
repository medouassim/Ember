import mongoose, { Schema, Document } from "mongoose";
import { IAiUsage } from "../types/models/aiUsage.js";

export interface IAiUsageDocument extends IAiUsage, Document {}

// One event per model call (retries included) for per-academy metering.
// Recorded only — nothing enforces limits off it yet.
const AiUsageSchema = new Schema<IAiUsageDocument>(
  {
    academyId: { type: Schema.Types.ObjectId, ref: "Academy", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    lessonId: { type: Schema.Types.ObjectId, ref: "Lesson" },
    kind: { type: String, enum: ["written_eval"], required: true },
    aiModel: { type: String, required: true },
    promptTokens: { type: Number },
    completionTokens: { type: Number },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

AiUsageSchema.index({ academyId: 1, createdAt: 1 });

const AiUsage = mongoose.model<IAiUsageDocument>("AiUsage", AiUsageSchema);
export default AiUsage;
