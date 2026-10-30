/* eslint-disable react-hooks/immutability -- three.js objects (camera, scene, buffers) are mutated in effects and the frame loop by design, outside React render */
import { useFrame } from "@react-three/fiber";
import { useEffect, useImperativeHandle, useMemo, type Ref } from "react";
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, PointsMaterial } from "three";
import type { ForgeHeat } from "../forgeHeat";
import type { AnvilParts } from "./anvilShape";
import { blendStops, type ForgePalette } from "./forgeColors";

// Sparks from the hot bar: one fixed pool (no allocation per frame), a steady
// trickle once the bar passes heat 3 (as AnvilStatic's CSS sparks do), and
// bursts on strikes. Physics, sizes and lifetimes are the prototype's.
export const SPARK_POOL = 220;

export type SparksHandle = {
  // `x` is where along the bar the burst starts (scene units); random along it if omitted
  spawn: (count: number, power: number, x?: number) => void;
};

type SparksProps = {
  parts: AnvilParts;
  palette: ForgePalette;
  heat: ForgeHeat;
  // How much of the pool may be used (the low tier uses half)
  limit: number;
  ref: Ref<SparksHandle>;
};

function dotTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const g = canvas.getContext("2d")!;
  const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.35, "rgba(255,255,255,0.6)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gradient;
  g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(canvas);
}

export default function Sparks({ parts, palette, heat, limit, ref }: SparksProps) {
  const pool = useMemo(() => {
    const position = new Float32Array(SPARK_POOL * 3);
    const color = new Float32Array(SPARK_POOL * 3);
    for (let i = 0; i < SPARK_POOL; i++) position[i * 3 + 1] = -100;
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(position, 3));
    geometry.setAttribute("color", new BufferAttribute(color, 3));
    const material = new PointsMaterial({
      size: 0.075,
      map: dotTexture(),
      vertexColors: true,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    return {
      geometry,
      material,
      position,
      color,
      velocity: new Float32Array(SPARK_POOL * 3),
      life: new Float32Array(SPARK_POOL),
      maxLife: new Float32Array(SPARK_POOL),
      trickle: 0,
    };
  }, []);
  useEffect(
    () => () => {
      pool.geometry.dispose();
      pool.material.map?.dispose();
      pool.material.dispose();
    },
    [pool],
  );

  // Young sparks are heat-4, cooling through heat-3 to heat-1 as they die.
  const stops = useMemo(() => [palette.heat[1], palette.heat[3], palette.heat[4]], [palette]);
  const tint = useMemo(() => new Color(), []);
  const { bar } = parts;

  useImperativeHandle(ref, () => ({
    spawn: (count, power, x) => {
      const { position, velocity, life, maxLife } = pool;
      for (let i = 0; i < limit && count > 0; i++) {
        if (life[i] > 0) continue;
        count--;
        const k = i * 3;
        position[k] = x ?? bar.x + (Math.random() - 0.5) * 1.6;
        position[k + 1] = bar.top;
        position[k + 2] = (Math.random() - 0.5) * 0.3;
        velocity[k] = (Math.random() - 0.5) * 1.4 * power;
        velocity[k + 1] = (0.7 + Math.random() * 1.6) * power;
        velocity[k + 2] = (Math.random() - 0.5) * 0.9 * power;
        maxLife[i] = life[i] = 0.7 + Math.random() * 1.5;
      }
    },
  }), [pool, limit, bar]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const { position, color, velocity, life, maxLife } = pool;

    // Trickle: none below heat 3, the prototype's 22 a second at heat 4.
    pool.trickle += dt * 22 * Math.min(Math.max(heat.heat - 3, 0), 1);
    while (pool.trickle >= 1) {
      pool.trickle -= 1;
      for (let i = 0; i < limit; i++) {
        if (life[i] > 0) continue;
        const k = i * 3;
        position[k] = bar.x + (Math.random() - 0.5) * 1.6;
        position[k + 1] = bar.top;
        position[k + 2] = (Math.random() - 0.5) * 0.3;
        velocity[k] = (Math.random() - 0.5) * 1.4;
        velocity[k + 1] = 0.7 + Math.random() * 1.6;
        velocity[k + 2] = (Math.random() - 0.5) * 0.9;
        maxLife[i] = life[i] = 0.7 + Math.random() * 1.5;
        break;
      }
    }

    for (let i = 0; i < SPARK_POOL; i++) {
      if (life[i] <= 0) continue;
      const k = i * 3;
      life[i] -= dt;
      velocity[k + 1] -= 1.1 * dt;
      velocity[k] *= 0.992;
      velocity[k + 2] *= 0.992;
      position[k] += velocity[k] * dt;
      position[k + 1] += velocity[k + 1] * dt;
      position[k + 2] += velocity[k + 2] * dt;
      if (life[i] <= 0) {
        position[k + 1] = -100;
        color[k] = color[k + 1] = color[k + 2] = 0;
        continue;
      }
      const left = life[i] / maxLife[i];
      // Bright enough to bloom while young, like the prototype's 2.4× red channel
      blendStops(stops, left * 2, tint).multiplyScalar(0.25 + 2.15 * left);
      color[k] = tint.r;
      color[k + 1] = tint.g;
      color[k + 2] = tint.b;
    }
    pool.geometry.attributes.position.needsUpdate = true;
    pool.geometry.attributes.color.needsUpdate = true;
  });

  return <points geometry={pool.geometry} material={pool.material} frustumCulled={false} />;
}
