"use client";

import { Canvas, type EventManager } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ForgeHeat } from "./forgeHeat";
import ForgeBloom from "./scene/ForgeBloom";
import { readForgePalette, type ForgePalette } from "./scene/forgeColors";
import ForgeWorld, { type ForgeTier } from "./scene/ForgeWorld";

// The 3D anvil (forge-3d-reference.html in React Three Fiber). Only ForgeStage
// loads this, through next/dynamic, so three.js stays out of every other chunk.
// - Size: the canvas measures its layout box (offsetSize), not the zoomed
//   on-screen box, and renders at devicePixelRatio × zoom (capped at 1.5, or 1
//   in the low tier), so it is sharp at every scale of the composition.
// - Rendering pauses while the stage is off-screen or the tab is hidden.
// - R3F's event system is off; ForgeWorld handles drags and clicks with pointer
//   events on the canvas only, and nothing captures the wheel, so the page
//   still scrolls over it.
type ForgeSceneProps = {
  heat: ForgeHeat;
  onReady: () => void;
  onLost: () => void;
};

const noEvents = (): EventManager<HTMLElement> => ({ enabled: false, priority: 0 });

// The canvas clears to --forge-bg, but bloom spreads a faint haze over all of
// it (about 2 colour levels at white heat), which would outline its box. The
// edges fade into the page instead (the bottom fade softens only the base's
// last few pixels, like contact with the ground).
const EDGE_FADE =
  "linear-gradient(to right, transparent, black 6%, black 94%, transparent), linear-gradient(to bottom, transparent, black 8%, black 95%, transparent)";
const EDGE_MASK: React.CSSProperties = {
  maskImage: EDGE_FADE,
  WebkitMaskImage: EDGE_FADE,
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
};

export default function ForgeScene({ heat, onReady, onLost }: ForgeSceneProps) {
  const host = useRef<HTMLDivElement>(null);
  const [palette, setPalette] = useState<ForgePalette | null>(null);
  const [tier, setTier] = useState<ForgeTier>("full");
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const zoom = useSyncExternalStore(heat.subscribe, () => heat.zoom, () => 1);
  const [deviceRatio, setDeviceRatio] = useState(() => window.devicePixelRatio || 1);
  // Unmounting releases the context on purpose (webglcontextlost fires); only a
  // loss while mounted sends ForgeStage back to the static anvil.
  const disposing = useRef(false);
  useLayoutEffect(() => {
    disposing.current = false;
    return () => {
      disposing.current = true;
    };
  }, []);

  // Follow the screen's pixel ratio (a window moved to another monitor).
  useEffect(() => {
    const query = matchMedia(`(resolution: ${deviceRatio}dppx)`);
    const update = () => setDeviceRatio(window.devicePixelRatio || 1);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [deviceRatio]);

  useEffect(() => {
    const el = host.current!;
    setPalette(readForgePalette(el));
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(el);
    const onVisibility = () => setTabVisible(document.visibilityState === "visible");
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const dpr = Math.min(deviceRatio, tier === "full" ? 1.5 : 1) * zoom;

  return (
    <div ref={host} data-forge-tier={tier} className="absolute inset-0" style={EDGE_MASK}>
      {palette && (
        <Canvas
          flat
          dpr={dpr}
          frameloop={onScreen && tabVisible ? "always" : "never"}
          resize={{ offsetSize: true }}
          events={noEvents}
          gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
          camera={{ fov: 32, near: 0.1, far: 100, position: [0, 1.5, 9] }}
          style={{ pointerEvents: "none" }}
          onCreated={({ gl }) => {
            gl.setClearColor(palette.bg, 1);
            // Only the canvas element takes pointer events, never its wrappers.
            gl.domElement.style.pointerEvents = "auto";
            gl.domElement.addEventListener(
              "webglcontextlost",
              () => {
                if (!disposing.current) onLost();
              },
              { once: true },
            );
          }}
        >
          <ForgeWorld
            heat={heat}
            palette={palette}
            tier={tier}
            onScreen={onScreen}
            onFirstFrame={onReady}
            onSlow={() => setTier("low")}
          />
          {tier === "full" && <ForgeBloom />}
        </Canvas>
      )}
    </div>
  );
}
