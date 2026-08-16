import mongoose, { Schema, Document } from "mongoose";
import { IAcademy } from "../types/models/academy.js";

export interface IAcademyDocument extends IAcademy, Document {}

const academySchema = new Schema<IAcademyDocument>({
    name: {
        type: String,
        required: true,
        trim: true
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    ownerId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    pathName: {
        type: String,
        required: true,
        default: "coding"
    },
    plan: {
        type: String,
        enum: ["free", "premium"],
        default: "free"
    },
}, { timestamps: true }
)
export default mongoose.model<IAcademyDocument>("Academy", academySchema);


