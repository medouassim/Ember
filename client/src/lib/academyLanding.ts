import type { AcademyLocation, AcademyTheme } from "@/types/Academy";

// Plain helpers for the academy landing hero, shared by the landing page
// (server) and the owner's settings preview (client). Nothing here trusts
// stored values: anything unknown or malformed is dropped, never thrown.

const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

// The schema's neutral defaults (server/src/models/Academy.ts), used when a
// stored colour is missing or isn't plain hex.
export const DEFAULT_THEME: AcademyTheme = {
  primaryColor: "#2563EB",
  secondaryColor: "#0F766E",
  backgroundColor: "#0D0D0D",
  surfaceColor: "#1A1A1A",
  textColor: "#F5F5F5",
  textMutedColor: "#8A8A8A",
  borderColor: "#2E2E2E",
};

/** The theme with every colour checked, so it can go straight into CSS. */
export function safeTheme(theme: Partial<AcademyTheme> | undefined): AcademyTheme {
  const out = { ...DEFAULT_THEME };
  for (const key of Object.keys(out) as (keyof AcademyTheme)[]) {
    const value = theme?.[key]?.trim();
    if (value && HEX_COLOR.test(value)) out[key] = value;
  }
  return out;
}

/** The academy's --color-* variables, for a container that previews a theme. */
export function themeVariables(theme: AcademyTheme): Record<string, string> {
  return {
    "--color-primary": theme.primaryColor,
    "--color-secondary": theme.secondaryColor,
    "--color-background": theme.backgroundColor,
    "--color-surface": theme.surfaceColor,
    "--color-text": theme.textColor,
    "--color-text-muted": theme.textMutedColor,
    "--color-border": theme.borderColor,
  };
}

/**
 * The quiet grey the hero used for its faintest decorations (#525252 on COOD),
 * derived from the theme: muted text pulled 30% toward the background.
 */
export function dimColor(theme: AcademyTheme): string {
  return `color-mix(in srgb, ${theme.textMutedColor} 70%, ${theme.backgroundColor})`;
}

function validCoordinate(value: unknown, limit: number): value is number {
  return typeof value === "number" && Number.isFinite(value) && Math.abs(value) <= limit;
}

function formatCoordinate(value: number, positive: string, negative: string): string {
  // -0.00001 would print as "-0.0000"; the hemisphere letter carries the sign.
  return `${Math.abs(value).toFixed(4)}° ${value < 0 ? negative : positive}`;
}

/**
 * The hero's location line: "LOC: 36.2641° N, 2.7539° E · Médéa, DZ" with
 * coordinates, just the place without them, null (hidden) with neither.
 */
export function formatLocation(location: Partial<AcademyLocation> | undefined): string | null {
  const place = typeof location?.place === "string" ? location.place.trim() : "";
  const { latitude, longitude } = location ?? {};
  if (validCoordinate(latitude, 90) && validCoordinate(longitude, 180)) {
    const coords = `LOC: ${formatCoordinate(latitude, "N", "S")}, ${formatCoordinate(longitude, "E", "W")}`;
    return place ? `${coords} · ${place}` : coords;
  }
  return place || null;
}

/**
 * A resized, auto-formatted copy of an uploaded Cloudinary image. Only URLs
 * with Cloudinary's "/image/upload/" segment are transformed; anything else
 * that isn't http(s) is refused.
 */
export function cloudinaryImageUrl(url: string, width: number): string | null {
  if (!/^https?:\/\//.test(url)) return null;
  const marker = "/image/upload/";
  const at = url.indexOf(marker);
  if (at === -1) return url;
  const head = url.slice(0, at + marker.length);
  return `${head}f_auto,q_auto,c_limit,w_${width}/${url.slice(at + marker.length)}`;
}

export const HERO_IMAGE_WIDTHS = [960, 1600, 2560] as const;
