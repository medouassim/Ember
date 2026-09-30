export type AcademyTheme = {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  textMutedColor: string;
  borderColor: string;
};


export type AcademyTagline = {
  prefix: string;
  highlight: string;
  suffix: string;
};

export type AiTutorTone =
  | "formal"
  | "casual"
  | "funny"
  | "strict"
  | "encouraging";
export type AiTutorFormality = "professional" | "friendly" | "very_casual";
export type AiTutorHumor = "none" | "occasional" | "frequent";

export type Academy = {
  _id: string;
  name: string;
  slug: string;
  pathName: string;
  plan: "free" | "premium";
  tagline: AcademyTagline;
  heroSubtitle: string;
  theme: AcademyTheme;
  aiTutorName: string;
  aiTutorTone: AiTutorTone;
  aiTutorFormality: AiTutorFormality;
  aiTutorHumor: AiTutorHumor;
  aiTutorCustomDescription?: string;
  aiTutorConfigured: boolean;
};