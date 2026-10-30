"use client";

import { createContext, useContext } from "react";
import { FORGE_CONNECTOR_ENDS, FORGE_FINAL_HEAT } from "./forgeGeometry";

// One source of truth for the forging scene. ForgeStory owns it and its GSAP
// timelines write it; readers poll it (the 3D scene in useFrame) instead of
// subscribing, so writing it never re-renders anything. ForgeStory also mirrors
// heat and progress to --forge-heat and --forge-progress on the scene for CSS.
export type ForgeMode = "pinned" | "static";

export type ForgeHeat = {
  // 0–1 through the story
  progress: number;
  // The bar's heat on the token scale: 0 = heat-0 … 4 = heat-4
  heat: number;
  // Which version ForgeStory shows; the 3D scene runs only when "pinned"
  mode: ForgeMode;
  // The composition's CSS zoom (1 outside the scaled four-corner layout)
  zoom: number;
  // Where the four connectors meet the anvil, x/y pairs in stage units. The 3D
  // scene updates them every frame as the anvil turns; otherwise they are
  // FORGE_CONNECTOR_ENDS. Poll them like heat.
  anchors: Float32Array;
  // Called when mode or zoom changes, never for heat or progress (poll those)
  subscribe: (listener: () => void) => () => void;
  notify: () => void;
};

export const restAnchors = () => Float32Array.from(FORGE_CONNECTOR_ENDS.flat());

export const createForgeHeat = (): ForgeHeat => {
  const listeners = new Set<() => void>();
  return {
    progress: 1,
    heat: FORGE_FINAL_HEAT,
    mode: "static",
    zoom: 1,
    anchors: restAnchors(),
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    notify: () => listeners.forEach((listener) => listener()),
  };
};

export const ForgeHeatContext = createContext<ForgeHeat | null>(null);

export function useForgeHeat(): ForgeHeat {
  const heat = useContext(ForgeHeatContext);
  if (!heat) throw new Error("useForgeHeat() must be used inside <ForgeStory>");
  return heat;
}
