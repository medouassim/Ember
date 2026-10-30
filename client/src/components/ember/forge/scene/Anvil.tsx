import { useEffect, useMemo, type RefObject } from "react";
import { CanvasTexture, type Mesh } from "three";
import type { AnvilParts } from "./anvilShape";
import type { ForgePalette } from "./forgeColors";

// The iron body (dark metallic, lit by the room environment) and its soft
// contact shadow. The prototype's floor plane is left out: on a canvas that is
// only a box in the page, its lighter colour would show the canvas's edges.
type AnvilProps = {
  parts: AnvilParts;
  palette: ForgePalette;
  meshRef: RefObject<Mesh | null>;
};

function shadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const g = canvas.getContext("2d")!;
  const gradient = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(0,0,0,0.75)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gradient;
  g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(canvas);
}

export default function Anvil({ parts, palette, meshRef }: AnvilProps) {
  const shadow = useMemo(() => shadowTexture(), []);
  useEffect(() => () => shadow.dispose(), [shadow]);

  return (
    <>
      <mesh ref={meshRef} geometry={parts.geometry}>
        <meshStandardMaterial color={palette.line} metalness={0.75} roughness={0.36} envMapIntensity={3} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={parts.bottom + 0.01}>
        <planeGeometry args={[6, 2.6]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
    </>
  );
}
