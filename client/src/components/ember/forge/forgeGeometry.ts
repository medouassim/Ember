// Forge stage geometry, in a plain module so the client ForgeStage and the
// server AnvilStatic share it. PLAN.md's stage units are px at the full 640px
// stage; below that everything scales with the stage width.
export const FORGE_STAGE_MAX_WIDTH = "640px";
export const FORGE_STAGE_ASPECT = "640 / 240";

// AnvilStatic's 380×160 drawing (hero-reference.html) inside the stage, in % of
// the stage. The silhouette's bounding box (SVG x 2–336) is centred, as
// forge-3d-reference.html centres the extruded anvil; the drawing spans stage
// y 68–228, so the face line is at y 114 and the hot bar at y 98–112.
export const FORGE_ANVIL_LEFT = "23.594%";
export const FORGE_ANVIL_TOP = "28.333%";
export const FORGE_ANVIL_SPAN = "59.375%";
