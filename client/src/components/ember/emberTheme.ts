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

// Absolute "/#how" so the link also works from /pricing and /academies.
export const NAV_LINKS: NavLink[] = [
  { label: "How it works", href: "/#how" },
  { label: "Academies", href: "/academies" },
  { label: "Pricing", href: "/pricing" },
];

// Every early-access CTA scrolls to the inquiry form on the landing page.
export const EARLY_ACCESS_LABEL = "Request early access";
export const EARLY_ACCESS_HREF = "/#book";

// One container for the nav, every landing section and the footer, so their
// left edges line up.
export const EMBER_CONTAINER = "mx-auto w-full max-w-[1280px] px-6 md:px-12";

// Keyboard focus ring for forge links and buttons (light ring on the dark ground).
export const FORGE_FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forge-text";
