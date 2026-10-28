"use client";

import { FORGE_STAGE_ASPECT, FORGE_STAGE_WIDTH } from "./forgeGeometry";

// Slot for the anvil the COOD card stands on.
// Contract (see docs/ember-redesign/PLAN.md):
// - Absolutely positioned in ForgeHero's forge block: bottom edge on the anvil's
//   base, centred on the page axis, sized from --forge-card-w (2.6 card widths,
//   aspect FORGE_STAGE_ASPECT), so it never shifts layout.
// - `fallback` is server-rendered (AnvilStatic) and stays visible until a scene
//   replaces it. Session B lazy-loads the R3F scene here with
//   dynamic(() => import("./ForgeScene"), { ssr: false }) and keeps the fallback
//   for loading, no-WebGL, reduced-motion, save-data and lost-context cases.
// - Decorative: aria-hidden and pointer-events-none. The card, side cards, drip
//   and hero text are HTML above it.
type ForgeStageProps = {
  fallback: React.ReactNode;
};

export default function ForgeStage({ fallback }: ForgeStageProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2"
      style={{ width: FORGE_STAGE_WIDTH, aspectRatio: FORGE_STAGE_ASPECT }}
    >
      <div className="absolute inset-0">{fallback}</div>
    </div>
  );
}
