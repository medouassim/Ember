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
    // The subject ("physics", "languages", ...). Empty until the owner sets
    // one; the tutor prompt and the pages have neutral fallbacks.
    pathName: {
        type: String,
        trim: true,
        default: ""
    },
    plan: {
        type: String,
        enum: ["free", "premium"],
        default: "free"
    },
    theme: {
        primaryColor: { type: String, default: "#7C3AED" },
        secondaryColor: { type: String, default: "#E14011" },
        backgroundColor: { type: String, default: "#0D0D0D" },
        surfaceColor: { type: String, default: "#1A1A1A" },
        textColor: { type: String, default: "#F5F5F5" },
        textMutedColor: { type: String, default: "#737373" },
        borderColor: { type: String, default: "#2E2E2E" }
    },
    // Empty until the owner sets one: the academy landing page then shows
    // "Welcome to" + the academy's name. (The old defaults were COOD's own
    // "It's All Cood Man!"; scripts/resetCoodDefaults.ts clears stored copies.)
    tagline: {
        prefix: { type: String, default: "" },
        highlight: { type: String, default: "" },
        suffix: { type: String, default: "" }
    },
    heroSubtitle: {
        type: String,
        default: "Learn at your own pace, earn XP, and grow with every lesson.",
    },

    // AI tutor personality — defaults give every academy a usable generic
    // tutor until the owner configures one.
    aiTutorName: {
        type: String,
        trim: true,
        default: "Tutor"
    },
    aiTutorTone: {
        type: String,
        enum: ["formal", "casual", "funny", "strict", "encouraging"],
        default: "encouraging"
    },
    aiTutorFormality: {
        type: String,
        enum: ["professional", "friendly", "very_casual"],
        default: "friendly"
    },
    aiTutorHumor: {
        type: String,
        enum: ["none", "occasional", "frequent"],
        default: "occasional"
    },
    aiTutorCustomDescription: {
        type: String,
        trim: true,
        maxlength: 500
    },
    aiTutorConfigured: {
        type: Boolean,
        default: false
    },
},
    { timestamps: true }
)
export default mongoose.model<IAcademyDocument>("Academy", academySchema);


