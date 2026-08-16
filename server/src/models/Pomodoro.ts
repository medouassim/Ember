import mongoose, { Schema } from "mongoose";
import { IPomodoroSession } from "../types/models/pomodoro.js";

export interface IPomodoroSessionDocument extends IPomodoroSession, Document {}

const PomodoroSessionSchema = new Schema<IPomodoroSessionDocument>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        duration: {
            type: Number,
            required: true,
            default: 25
        },
        completed: {
            type: Boolean,
            default: false
        },
        lessonId: {
            type: Schema.Types.ObjectId,
            ref: "Lesson",
            default: null
        },
        xpAwarded: {
            type: Number,
            default: 0
        },
    },
    {
        timestamps: true
    }
)
const PomodoroSession = mongoose.model<IPomodoroSessionDocument>(
  "PomodoroSession",
  PomodoroSessionSchema
);

export default PomodoroSession;