// Forge stage geometry, in a plain module so client (ForgeStage, ForgeStory)
// and server (AnvilStatic, ForgeSection) code share it. PLAN.md's stage units
// are px at the full 640px stage; below that everything scales with the stage.
export const FORGE_STAGE_MAX_WIDTH = "640px";
export const FORGE_STAGE_UNITS = { w: 640, h: 400 };
export const FORGE_STAGE_ASPECT = `${FORGE_STAGE_UNITS.w} / ${FORGE_STAGE_UNITS.h}`;

// The anvil's silhouette from hero-reference.html (SVG units, 380×160 box). The
// flat AnvilStatic draws it and the 3D scene extrudes it, as forge-3d-reference.html does.
export const ANVIL_PATH =
  "M66 46 L336 46 L336 80 L276 80 C254 80 244 94 244 112 L244 124 L286 124 L298 158 L86 158 L98 124 L140 124 L140 112 C140 94 130 80 108 80 L76 80 C46 80 22 70 2 57 C24 52 44 46 66 46 Z";

// AnvilStatic's 380×160 drawing (hero-reference.html) inside the stage, in % of
// the stage. The silhouette's bounding box (SVG x 2–336) is centred, as
// forge-3d-reference.html centres the extruded anvil; the drawing spans stage
// y 228–388, so the face line is at y 274 and the hot bar at y 258–272.
export const FORGE_ANVIL_LEFT = "23.594%";
export const FORGE_ANVIL_TOP = "57%";
export const FORGE_ANVIL_SPAN = "59.375%";

// The forged card stands on the face line, centred on the bar (stage x 343).
export const FORGE_CARD_LEFT = "53.594%";
export const FORGE_CARD_BOTTOM = "31.5%";

// Where the step connectors meet the anvil, in stage units, in step order:
// the bar's two ends, the horn tip and the heel under the face.
export const FORGE_CONNECTOR_ENDS: readonly (readonly [number, number])[] = [
  [263, 265],
  [423, 265],
  [153, 285],
  [487, 308],
];

// Heat on the token scale (0 = heat-0 … 4 = heat-4) when nothing drives it:
// the story's final state, also used without JS and under reduced motion.
export const FORGE_FINAL_HEAT = 1;

// The four-corner composition is designed at the container's full content
// width and scaled with CSS zoom to fit smaller viewports, never above 1 and
// pinned only down to FORGE_MIN_SCALE. ForgeStory measures its full-size height
// and derives the pin thresholds from it.
export const FORGE_SCENE_WIDTH = 1184;
export const FORGE_MIN_SCALE = 0.8;
// EMBER_CONTAINER's side padding from 768px, and room for a classic scrollbar
// (media queries measure the viewport including it).
export const FORGE_SECTION_PAD_X = 48;
export const FORGE_SCROLLBAR_ALLOWANCE = 16;
// The pinned scene's top and bottom padding inside the viewport.
export const FORGE_PIN_PAD_Y = 24;

// What forge.css uses before ForgeStory has measured, and without JS: the same
// thresholds from the default-font measurement (full height 497px, so
// 1184 × 0.8 + 96 + 16 wide and 497 × 0.8 + 48 tall). Keep forge.css in sync.
export const FORGE_CORNERS_FALLBACK_QUERY = "(min-width: 1060px) and (min-height: 446px) and (pointer: fine)";
