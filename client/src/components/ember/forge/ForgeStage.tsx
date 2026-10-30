"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { canRunForgeScene } from "./forgeCapability";
import { FORGE_STAGE_ASPECT, FORGE_STAGE_MAX_WIDTH } from "./forgeGeometry";
import { useForgeHeat, type ForgeHeat } from "./forgeHeat";
import ForgeSceneBoundary from "./ForgeSceneBoundary";

// The 3D chunk (three.js, R3F, postprocessing) is only fetched when this renders.
const ForgeScene = dynamic(() => import("./ForgeScene"), { ssr: false });

// Slot for the anvil in ForgeSection ("How it works").
// Contract (see docs/ember-redesign/PLAN.md):
// - In normal flow, centred, full width up to FORGE_STAGE_MAX_WIDTH with a fixed
//   FORGE_STAGE_ASPECT, so mounting the scene never shifts layout. Nothing is
//   drawn outside this box.
// - `fallback` (AnvilStatic) is server-rendered and always stays in the DOM.
//   The 3D scene loads only in the pinned version, after the first scroll, once
//   the stage is within a viewport of the screen and the browser is idle, and only where
//   canRunForgeScene() allows it. It fades in over the fallback after its first
//   frame; the fallback is then hidden (not removed) and comes back on a lost
//   context, a failed load or a switch away from the pinned version.
// - Decorative: aria-hidden and pointer-events-none; only the canvas itself
//   takes pointer events.
type ForgeStageProps = {
  fallback: React.ReactNode;
};

// A failed load or a lost context keeps the static anvil for the rest of the page view.
let sceneFailed = false;

export default function ForgeStage({ fallback }: ForgeStageProps) {
  const heat = useForgeHeat();
  const mode = useSyncExternalStore(heat.subscribe, () => heat.mode, () => "static" as const);
  const stage = useRef<HTMLDivElement>(null);
  const [wanted, setWanted] = useState(false);
  const [failed, setFailed] = useState(sceneFailed);
  const [fallbackHidden, setFallbackHidden] = useState(false);
  const pinned = mode === "pinned";

  // After the visitor's first scroll (or on a page that opens scrolled), with the
  // stage within a viewport of the screen, then idle: only then may the chunk be
  // fetched. On tall screens the stage's top edge sits at the fold, so without
  // the scroll gate the landing's first load would fetch it.
  useEffect(() => {
    if (!pinned || wanted || failed || !canRunForgeScene()) return;
    let cancelIdle = () => {};
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if ("requestIdleCallback" in window) {
          const id = window.requestIdleCallback(() => setWanted(true), { timeout: 2000 });
          cancelIdle = () => window.cancelIdleCallback(id);
        } else {
          const id = setTimeout(() => setWanted(true), 200);
          cancelIdle = () => clearTimeout(id);
        }
      },
      { rootMargin: "100% 0px" },
    );
    const watch = () => observer.observe(stage.current!);
    if (window.scrollY > 0) watch();
    else window.addEventListener("scroll", watch, { once: true, passive: true });
    return () => {
      window.removeEventListener("scroll", watch);
      observer.disconnect();
      cancelIdle();
    };
  }, [pinned, wanted, failed]);

  const fail = useCallback(() => {
    sceneFailed = true;
    setFailed(true);
    setFallbackHidden(false);
  }, []);

  return (
    <>
      <div
        ref={stage}
        aria-hidden="true"
        className="pointer-events-none relative mx-auto w-full overflow-hidden"
        style={{ maxWidth: FORGE_STAGE_MAX_WIDTH, aspectRatio: FORGE_STAGE_ASPECT }}
      >
        <div className="absolute inset-0" style={fallbackHidden ? { visibility: "hidden" } : undefined}>
          {fallback}
        </div>
        {pinned && wanted && !failed && (
          <ForgeSceneBoundary onError={fail}>
            <ForgeSceneLayer heat={heat} onLost={fail} onFallbackHidden={setFallbackHidden} />
          </ForgeSceneBoundary>
        )}
      </div>
      {/* Only while the 3D anvil is live: it is the only version that turns or strikes */}
      {fallbackHidden && (
        <p
          aria-hidden="true"
          className="forge-intro pointer-events-none absolute inset-x-0 top-full mt-2 text-center text-[13px] leading-5 text-forge-muted"
        >
          Drag to turn · Click to strike
        </p>
      )}
    </>
  );
}

// The canvas layer: invisible until the scene's first frame, then a 400ms
// crossfade, then the fallback underneath is hidden. Unmounting shows it again.
function ForgeSceneLayer({
  heat,
  onLost,
  onFallbackHidden,
}: {
  heat: ForgeHeat;
  onLost: () => void;
  onFallbackHidden: (hidden: boolean) => void;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => () => onFallbackHidden(false), [onFallbackHidden]);

  return (
    <div
      className="absolute inset-0 transition-opacity duration-400"
      style={{ opacity: ready ? 1 : 0 }}
      onTransitionEnd={(event) => {
        if (event.target === event.currentTarget) onFallbackHidden(true);
      }}
    >
      <ForgeScene heat={heat} onReady={() => setReady(true)} onLost={onLost} />
    </div>
  );
}
