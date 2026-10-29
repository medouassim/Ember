// Forge stage geometry, in a plain module so client (ForgeStage, ForgeStory)
// and server (AnvilStatic, ForgeSection) code share it. PLAN.md's stage units
// are px at the full 640px stage; below that everything scales with the stage.
export const FORGE_STAGE_MAX_WIDTH = "640px";
export const FORGE_STAGE_UNITS = { w: 640, h: 400 };
export const FORGE_STAGE_ASPECT = `${FORGE_STAGE_UNITS.w} / ${FORGE_STAGE_UNITS.h}`;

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

// The four-corner scene layout. Its min-height is the pinned scene's measured
// height (599px at every width from 1200px) plus a 25px margin, so the scene
// always fits the viewport while pinned. forge.css repeats this query.
export const FORGE_SCENE_QUERY = "(min-width: 1200px) and (min-height: 624px)";
