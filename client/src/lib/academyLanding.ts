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

// ── Contrast (WCAG 2) ───────────────────────────────────────────────────────

function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

function rgbToHex(rgb: number[]): string {
  return `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** sRGB mix: `amount` of `b` into `a` (0 → a, 1 → b). */
export function mixHex(a: string, b: string, amount: number): string {
  const [x, y] = [hexToRgb(a), hexToRgb(b)];
  return rgbToHex(x.map((v, i) => v + (y[i] - v) * amount));
}

/**
 * The colour itself if it reaches `min` against `against`; otherwise mixed in
 * 5% steps toward black or white (whichever is farther from `against`) until it does.
 */
export function ensureContrast(color: string, against: string, min: number): string {
  if (contrastRatio(color, against) >= min) return color;
  const target = contrastRatio("#000000", against) > contrastRatio("#FFFFFF", against) ? "#000000" : "#FFFFFF";
  for (let step = 1; step <= 20; step++) {
    const candidate = mixHex(color, target, step / 20);
    if (contrastRatio(candidate, against) >= min) return candidate;
  }
  return target;
}

/** Black or white, whichever reads better on every one of the given backgrounds (always ≥ 4.58:1 on one). */
export function readableOn(...backgrounds: string[]): "#000000" | "#FFFFFF" {
  const worst = (fg: string) => Math.min(...backgrounds.map((bg) => contrastRatio(fg, bg)));
  return worst("#000000") >= worst("#FFFFFF") ? "#000000" : "#FFFFFF";
}

/**
 * Small secondary text: the theme's muted colour, pulled toward the text colour
 * until it reaches AA (4.5:1) on every given background.
 */
export function readableMuted(theme: AcademyTheme, against: string | string[] = theme.backgroundColor): string {
  const backgrounds = Array.isArray(against) ? against : [against];
  const passes = (c: string) => backgrounds.every((bg) => contrastRatio(c, bg) >= 4.5);
  for (let step = 0; step <= 20; step++) {
    const candidate = mixHex(theme.textMutedColor, theme.textColor, step / 20);
    if (passes(candidate)) return candidate;
  }
  return readableOn(...backgrounds);
}

/**
 * A path's accent on the card surface: its own colour when it shows (3:1, as a
 * border or bar), else the academy's primary, secondary, then text colour.
 */
export function pathAccent(pathColor: string | undefined, theme: AcademyTheme): string {
  const candidates = [pathColor?.trim() ?? "", theme.primaryColor, theme.secondaryColor];
  const found = candidates.find((c) => HEX_COLOR.test(c) && contrastRatio(c, theme.surfaceColor) >= 3);
  return found ?? ensureContrast(theme.textColor, theme.surfaceColor, 4.5);
}
