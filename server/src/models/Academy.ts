import mongoose, { Schema, Document } from "mongoose";
import { IAcademy } from "../types/models/academy.js";
import { HERO_BACKGROUND_KINDS, MAX_HERO_ICONS } from "../utils/landingOptions.js";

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
    // Neutral defaults (Session G; COOD's violet and orange used to be the
    // defaults). Measured: white text on primary 5.17:1 and on secondary
    // 5.47:1; primary 3.76:1 and secondary 3.55:1 on the background; muted text
    // 5.63:1 on the background and 5.04:1 on the surface. Mongoose stores these
    // on create, so changing them never recolours an existing academy.
    theme: {
        primaryColor: { type: String, default: "#2563EB" },
        secondaryColor: { type: String, default: "#0F766E" },
        backgroundColor: { type: String, default: "#0D0D0D" },
        surfaceColor: { type: String, default: "#1A1A1A" },
        textColor: { type: String, default: "#F5F5F5" },
        textMutedColor: { type: String, default: "#8A8A8A" },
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

    // The landing hero's look (Session G). Everything is optional: with
    // nothing set the hero shows no location line, the neutral background
    // built from the theme, and no icons.
    location: {
        place: { type: String, trim: true, maxlength: 60, default: "" },
        latitude: { type: Number, min: -90, max: 90, default: null },
        longitude: { type: Number, min: -180, max: 180, default: null }
    },
    heroBackground: {
        kind: { type: String, enum: HERO_BACKGROUND_KINDS, default: "default" },
        presetId: { type: String, default: "" },
        image: {
            type: new Schema({ url: String, publicId: String }, { _id: false }),
            default: undefined
        }
    },
    heroIcons: {
        setId: { type: String, default: null },
        names: {
            type: [String],
            default: [],
            validate: {
                validator: (names: string[]) => names.length <= MAX_HERO_ICONS,
                message: `At most ${MAX_HERO_ICONS} icons`
            }
        }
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


