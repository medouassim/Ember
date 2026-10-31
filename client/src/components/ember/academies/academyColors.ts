import { EMBER_AMBER, EMBER_DEEP } from "../emberTheme";

// Colours for an academy's card on /academies, from the public directory data.
// The server already sends only #RGB/#RRGGBB; they are checked again here
// because they go straight into inline CSS.
const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

// --forge-bg and the two text tokens, for the contrast maths only.
const FORGE_BG = "#0B0806";
const FORGE_INK = "#1A0E05";
const FORGE_TEXT = "#EDE6DD";

// The hover glow must stand out from the page: at least 3:1 against it
// (the non-text contrast minimum). Darker colours use a heat token instead.
const MIN_GLOW_CONTRAST = 3;
const GLOW_FALLBACK = "var(--forge-heat-3)";

export function validHex(value: string | undefined): string | undefined {
  return value && HEX_COLOR.test(value) ? value : undefined;
}

function luminance(hex: string): number {
  const h = hex.length === 4 ? hex.replace(/^#(.)(.)(.)$/, "#$1$1$2$2$3$3") : hex;
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// The colour the card's border and glow take on hover and focus.
export function glowColor(primary: string | undefined): string {
  const hex = validHex(primary);
  return hex && contrast(hex, FORGE_BG) >= MIN_GLOW_CONTRAST ? hex : GLOW_FALLBACK;
}

// The initial mark: the academy's primary → secondary gradient (Ember's own
// gradient without valid colours), with whichever text colour reads better on
// both ends. The initial is large bold text, so 3:1 is the AA minimum.
export function markColors(primary: string | undefined, secondary: string | undefined) {
  const from = validHex(primary) ?? EMBER_DEEP;
  const to = validHex(secondary) ?? (validHex(primary) ? from : EMBER_AMBER);
  const worst = (text: string) => Math.min(contrast(text, from), contrast(text, to));
  const text = worst(FORGE_INK) >= worst(FORGE_TEXT) ? FORGE_INK : FORGE_TEXT;
  return { background: `linear-gradient(135deg, ${from}, ${to})`, color: text };
}
