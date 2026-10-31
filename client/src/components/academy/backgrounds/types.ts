import type { ComponentType } from "react";
import type { AcademyTheme } from "@/types/Academy";

// What every background preset component receives (see README.md).
export type BackgroundProps = {
  // The academy's colours, already checked as plain hex (safeTheme).
  theme: AcademyTheme;
  academy: { name: string; slug: string };
};

export type BackgroundThumbnailProps = { theme: AcademyTheme };

export type BackgroundPreset = {
  id: string;
  name: string;
  // false: a placeholder. Shown to owners only as a disabled "Coming soon",
  // refused by the server, and drawn as the default if ever stored.
  ready: boolean;
  Thumbnail: ComponentType<BackgroundThumbnailProps>;
  Background: ComponentType<BackgroundProps>;
  // How the hero's small progress card looks with this preset: "terminal"
  // (window dots, student@slug, monospace) or the plain "card" (the default).
  statsCard?: HeroStatsCardStyle;
};

export type HeroStatsCardStyle = "card" | "terminal";
