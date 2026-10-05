import { Types } from "mongoose";

export interface IAiUsage {
  academyId: Types.ObjectId;
  userId: Types.ObjectId;
  lessonId?: Types.ObjectId;
  kind: "written_eval";
  // Named aiModel, not model: a `model` path would shadow Document#model().
  aiModel: string;
  promptTokens?: number;
  completionTokens?: number;
  createdAt: Date;
}
