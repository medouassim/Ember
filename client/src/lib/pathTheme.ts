export type PathThemeColors = {
  primary: string;
  secondary: string;
};

/**
 * Derives a path's FloorMap colours from its own stored data, replacing the
 * old PATH_THEMES map that was keyed to COOD's six original slugs.
 *
 * FloorMap paints gradients from a primary/secondary pair, but a Path stores
 * accentColor (the bright surface colour) alongside goldColor/lightColor —
 * which are near-black ink colours for the card, not a second gradient stop.
 * Taking a darker shade of the accent keeps every gradient in the path's own
 * hue, works for any academy with no per-slug lookup, and asks instructors to
 * pick one meaningful colour rather than reason about gradient endpoints.
 *
 * With no path (or no accent set), falls back to the academy's own theme tokens.
 */
export function pathTheme(
  path?: { accentColor?: string } | null
): PathThemeColors {
  const accent = path?.accentColor?.trim();

  if (!accent) {
    return {
      primary: "var(--color-primary)",
      secondary: "var(--color-secondary)",
    };
  }

  return {
    primary: accent,
    secondary: `color-mix(in srgb, ${accent} 62%, #000)`,
  };
}
