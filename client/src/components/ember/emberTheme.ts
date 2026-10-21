// Ember's own warm identity — deep ember-orange to bright amber, deliberately
// distinct from COOD's purple-to-orange (#7C3AED, #E14011).
export const ORANGE = "#FF6A39";
export const EMBER_DEEP = "#FF5E1A";
export const EMBER_AMBER = "#FFC145";
export const EMBER_GRADIENT = `linear-gradient(135deg, ${EMBER_DEEP}, ${EMBER_AMBER})`;

// Surfaces
export const EMBER_BG = "#0D0805";
export const EMBER_SURFACE = "#171310";
export const EMBER_SURFACE_DEEP = "#12100D";
export const EMBER_BORDER = "#2E2620";
export const EMBER_BORDER_STRONG = "#3A2E22";

// Text
export const EMBER_TEXT_MUTED = "#9C9186";
export const EMBER_TEXT_FAINT = "#6B6259";

export type NavLink = { label: string; href: string };

export const NAV_LINKS: NavLink[] = [
  { label: "Platform", href: "/#how" },
  { label: "Infrastructure", href: "/#features" },
  { label: "Academies", href: "/academies" },
  { label: "Pricing", href: "/pricing" },
];
