"use client";

import { FORGE_STAGE_ASPECT, FORGE_STAGE_MAX_WIDTH } from "./forgeGeometry";

// Slot for the anvil in ForgeSection ("How it works").
// Contract (see docs/ember-redesign/PLAN.md):
// - In normal flow, centred, full width up to FORGE_STAGE_MAX_WIDTH with a fixed
//   FORGE_STAGE_ASPECT, so mounting a scene never shifts layout. Nothing is
//   drawn outside this box.
// - `fallback` is server-rendered (AnvilStatic) and stays visible until a scene
//   replaces it. Session B lazy-loads the R3F scene here with
//   dynamic(() => import("./ForgeScene"), { ssr: false }) and keeps the fallback
//   for loading, no-WebGL, reduced-motion, save-data and lost-context cases.
// - The scene follows the story's heat: read useForgeHeat() (forgeHeat.tsx) in
//   useFrame, never React state. The forged card is HTML above the canvas.
// - Decorative: aria-hidden and pointer-events-none, so it never blocks page
//   scroll or clicks.
type ForgeStageProps = {
  fallback: React.ReactNode;
};

export default function ForgeStage({ fallback }: ForgeStageProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative mx-auto w-full overflow-hidden"
      style={{ maxWidth: FORGE_STAGE_MAX_WIDTH, aspectRatio: FORGE_STAGE_ASPECT }}
    >
      <div className="absolute inset-0">{fallback}</div>
    </div>
  );
}
