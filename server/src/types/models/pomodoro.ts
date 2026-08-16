import { Types } from "mongoose";

export interface IPomodoroSession {
    userId: Types.ObjectId;
    duration: number;
    completed: boolean;
    lessonId?: Types.ObjectId | null;
    xpAwarded: number;
    createdAt: Date;
    updatedAt: Date;
}