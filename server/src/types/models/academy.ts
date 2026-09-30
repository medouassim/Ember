import { Types } from "mongoose";
export interface IAcademyTheme {
     primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    surfaceColor: string;
    textColor: string;
    textMutedColor: string;
    borderColor: string;
}
export interface IAcademyTagline {
    prefix: string;
    highlight: string;
    suffix: string;
}

export type AiTutorTone =
    | "formal"
    | "casual"
    | "funny"
    | "strict"
    | "encouraging";
export type AiTutorFormality = "professional" | "friendly" | "very_casual";
export type AiTutorHumor = "none" | "occasional" | "frequent";
export interface IAcademy {
    name: string;
    slug: string;
    ownerId: Types.ObjectId;
    pathName: string;
    plan: "free" | "premium";
    theme:  IAcademyTheme;
    tagline: IAcademyTagline;
    heroSubtitle: string;

    // AI tutor personality — configured per-academy, no-code, via settings.
    aiTutorName: string;
    aiTutorTone: AiTutorTone;
    aiTutorFormality: AiTutorFormality;
    aiTutorHumor: AiTutorHumor;
    aiTutorCustomDescription?: string;
    aiTutorConfigured: boolean;

    createdAt: Date;
    updatedAt: Date;
}