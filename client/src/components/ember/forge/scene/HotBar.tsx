import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { CanvasTexture, Color, SRGBColorSpace, type Mesh, type MeshStandardMaterial, type PointLight } from "three";
import type { ForgeHeat } from "../forgeHeat";
import type { AnvilParts } from "./anvilShape";
import { blendStops, heatGlow, type ForgePalette } from "./forgeColors";
import type { ForgeFx } from "./ForgeWorld";

// The hot bar and the warm point light above it, both following the shared
// heat every frame. The emissive map is the prototype's heat gradient (red ends,
// white-hot centre) built from the tokens; the emissive colour runs heat-0 →
// heat-1 → … → white-hot along the heat, so the full gradient shows at heat 4.
type HotBarProps = {
  parts: AnvilParts;
  palette: ForgePalette;
  heat: ForgeHeat;
  fx: ForgeFx;
  meshRef: RefObject<Mesh | null>;
};

// The prototype's peaks: emissive 2.1–2.2 and a 3.0–3.2 point light (×π for
// three's physical light units since r155).
const EMISSIVE_PEAK = 2.2;
const LIGHT_PEAK = 4.5 * Math.PI;

function barTexture(palette: ForgePalette) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 4;
  const g = canvas.getContext("2d")!;
  const gradient = g.createLinearGradient(0, 0, 256, 0);
  const end = palette.heat[1].clone().multiplyScalar(0.3).getStyle();
  const red = palette.heat[1].getStyle();
  const orange = palette.heat[3].getStyle();
  const white = palette.whiteHot.getStyle();
  const stops: [number, string][] = [
    [0, end],
    [0.18, red],
    [0.34, orange],
    [0.5, white],
    [0.66, orange],
    [0.82, red],
    [1, end],
  ];
  stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
  g.fillStyle = gradient;
  g.fillRect(0, 0, 256, 4);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export default function HotBar({ parts, palette, heat, fx, meshRef }: HotBarProps) {
  const texture = useMemo(() => barTexture(palette), [palette]);
  useEffect(() => () => texture.dispose(), [texture]);
  const glowStops = useMemo(() => [...palette.heat.slice(0, 4), palette.whiteHot], [palette]);
  const material = useRef<MeshStandardMaterial>(null);
  const light = useRef<PointLight>(null);
  const emissive = useMemo(() => new Color(), []);

  useFrame(() => {
    if (!material.current || !light.current) return;
    const glow = heatGlow(heat.heat);
    const flicker = 0.9 + Math.sin(fx.time * 9.1) * 0.05 + Math.sin(fx.time * 23.7) * 0.04;
    material.current.emissive.copy(blendStops(glowStops, heat.heat, emissive));
    material.current.emissiveIntensity = EMISSIVE_PEAK * glow * flicker + fx.flash * 1.6;
    light.current.intensity = LIGHT_PEAK * glow * flicker + fx.flash * 3 * Math.PI;
  });

  const { bar } = parts;
  return (
    <>
      <mesh ref={meshRef} position={[bar.x, bar.y, 0]}>
        <boxGeometry args={[bar.width, bar.height, bar.depth]} />
        <meshStandardMaterial
          ref={material}
          color={palette.heat[0]}
          emissive={palette.heat[0]}
          emissiveMap={texture}
          emissiveIntensity={0}
          roughness={0.55}
          metalness={0.2}
        />
      </mesh>
      <pointLight ref={light} color={palette.heat[3]} intensity={0} distance={7} decay={2} position={[bar.x, bar.top + 0.45, 0.5]} />
    </>
  );
}
