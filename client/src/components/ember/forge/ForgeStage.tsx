"use client";

// Slot where the fire stream lands: the anvil under the hero headline.
// Contract (see docs/ember-redesign/PLAN.md):
// - Absolutely positioned inside the hero's zero-height forge layer, bottom edge
//   on the glowing horizon line, so it never shifts layout.
// - Fixed aspect FORGE_STAGE_ASPECT, width min(100%, 760px), centred.
// - `fallback` is server-rendered (AnvilStatic) and stays visible until a scene
//   replaces it. Session B lazy-loads the R3F scene here with
//   dynamic(() => import("./ForgeScene"), { ssr: false }) and keeps the fallback
//   for loading, no-WebGL and reduced-motion cases.
// - Decorative: aria-hidden and pointer-events-none (a scene may re-enable
//   pointer events on its own canvas only; hero text and cards sit above it).
export const FORGE_STAGE_ASPECT = "760 / 360";

type ForgeStageProps = {
  fallback: React.ReactNode;
};

export default function ForgeStage({ fallback }: ForgeStageProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 left-1/2 w-[min(100%,760px)] -translate-x-1/2"
      style={{ aspectRatio: FORGE_STAGE_ASPECT }}
    >
      <div className="absolute inset-x-0 bottom-0 flex justify-center">{fallback}</div>
    </div>
  );
}
