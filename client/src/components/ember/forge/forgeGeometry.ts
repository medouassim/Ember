// Forge geometry, all derived from the COOD card width (--forge-card-w, set on
// the forge block in ForgeHero). PLAN.md's stage units are px at a 300px card.
//
// The card stands on the anvil's flat face (SVG x 66–336 at y 46 of the 380×160
// drawing), and the face is 1.2× the card so the card never overhangs it.
const CARD = "var(--forge-card-w)";

// Anvil drawn width: face (1.2 × card) is 270 of its 380 units.
export const FORGE_ANVIL_WIDTH = `calc(${CARD} * 1.68889)`;
// Anvil height under its face: 114 of 380 units (y 46 → 160).
export const FORGE_BELOW_FACE = `calc(${CARD} * 0.50667)`;

// Stage: 2.6 card widths wide, 1.1 card widths above the face plus the anvil below.
export const FORGE_STAGE_WIDTH = `calc(${CARD} * 2.6)`;
export const FORGE_STAGE_ASPECT = "780 / 482";

// AnvilStatic inside the stage, in % of the stage width, placed so the face
// centre (SVG x 201) sits on the page axis rather than the drawing's centre.
export const FORGE_ANVIL_LEFT = "15.641%";
export const FORGE_ANVIL_SPAN = "64.957%";

// Side cards start 12px past the face's end (0.1 card + 12px clear of the COOD
// card), so they stand on the baseline beside the anvil, never on it.
export const FORGE_SIDE_OFFSET = `calc(50% + ${CARD} * 0.6 + 12px)`;
