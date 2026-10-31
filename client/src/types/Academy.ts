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
  location?: AcademyLocation;
  heroBackground?: AcademyHeroBackground;
  heroIcons?: AcademyHeroIcons;
  theme: AcademyTheme;
  aiTutorName: string;
  aiTutorTone: AiTutorTone;
  aiTutorFormality: AiTutorFormality;
  aiTutorHumor: AiTutorHumor;
  aiTutorCustomDescription?: string;
  aiTutorConfigured: boolean;
};
// The landing hero (Session G). Older academies may not have these stored;
// the API returns schema defaults, and every reader still treats them as optional.
export type AcademyLocation = {
  place: string;
  latitude: number | null;
  longitude: number | null;
};

export type HeroBackgroundKind = "default" | "preset" | "image";

export type AcademyHeroBackground = {
  kind: HeroBackgroundKind;
  presetId: string;
  image?: { url: string; publicId: string };
};

export type AcademyHeroIcons = {
  setId: string | null;
  names: string[];
};
