import { Color } from "three";

// The scene's colours, read once from the forge tokens. They live on the
// .ember-forge wrapper, not on :root, so they are read from an element inside it.
export type ForgePalette = {
  // heat-0 … heat-4
  heat: readonly Color[];
  // The bar's white-hot centre, hotter than any token (the literal AnvilStatic uses)
  whiteHot: Color;
  bg: Color;
  line: Color;
  line3: Color;
  ink: Color;
  muted: Color;
};

export function readForgePalette(el: Element): ForgePalette {
  const style = getComputedStyle(el);
  const token = (name: string) => new Color(style.getPropertyValue(name).trim());
  return {
    heat: [0, 1, 2, 3, 4].map((i) => token(`--forge-heat-${i}`)),
    whiteHot: new Color("#FFF1D6"),
    bg: token("--forge-bg"),
    line: token("--forge-line"),
    line3: token("--forge-line-3"),
    ink: token("--forge-ink"),
    muted: token("--forge-muted"),
  };
}

// Writes the colour at `t` (0 … stops.length − 1, continuous) into `out`, so
// per-frame callers never allocate.
export function blendStops(stops: readonly Color[], t: number, out: Color): Color {
  const clamped = Math.min(Math.max(t, 0), stops.length - 1);
  const i = Math.min(Math.floor(clamped), stops.length - 2);
  return out.copy(stops[i]).lerp(stops[i + 1], clamped - i);
}

// 0–1 strength of the bar's glow and light along the heat scale (heat 0 … 4).
const GLOW = [0, 0.35, 0.7, 0.9, 1];
export function heatGlow(heat: number): number {
  const h = Math.min(Math.max(heat, 0), 4);
  const i = Math.min(Math.floor(h), 3);
  return GLOW[i] + (GLOW[i + 1] - GLOW[i]) * (h - i);
}
