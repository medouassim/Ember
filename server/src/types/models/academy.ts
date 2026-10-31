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

// Optional line under the hero title. Coordinates are both set or both null.
export interface IAcademyLocation {
    place: string;
    latitude: number | null;
    longitude: number | null;
}

export type HeroBackgroundKind = "default" | "preset" | "image";
export interface IAcademyHeroBackground {
    kind: HeroBackgroundKind;
    // A ready preset's id (utils/landingOptions.ts); used when kind is "preset".
    presetId: string;
    // The owner's upload, kept while another kind is showing until it's removed
    // or replaced. Set only by the upload route.
    image?: { url: string; publicId: string };
}

export interface IAcademyHeroIcons {
    // The set the owner started from (null: none, or edited from scratch).
    setId: string | null;
    // Lucide names from the allowlist, at most 8.
    names: string[];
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
    location: IAcademyLocation;
    heroBackground: IAcademyHeroBackground;
    heroIcons: IAcademyHeroIcons;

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