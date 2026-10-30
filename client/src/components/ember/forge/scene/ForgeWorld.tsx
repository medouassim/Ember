/* eslint-disable react-hooks/immutability -- three.js objects (camera, scene, buffers) are mutated in effects and the frame loop by design, outside React render */
import { useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Euler, Raycaster, Vector2, Vector3, type Group, type Mesh, type PerspectiveCamera } from "three";
import { restAnchors, type ForgeHeat } from "../forgeHeat";
import { FORGE_STAGE_UNITS } from "../forgeGeometry";
import Anvil from "./Anvil";
import { buildAnvil } from "./anvilShape";
import type { ForgePalette } from "./forgeColors";
import ForgeLighting from "./ForgeLighting";
import HotBar from "./HotBar";
import Sparks, { SPARK_POOL, type SparksHandle } from "./Sparks";

// Shared per-frame effect state: scene time and the strike flash (1 → 0).
export type ForgeFx = { time: number; flash: number };

export type ForgeTier = "full" | "low";

type ForgeWorldProps = {
  heat: ForgeHeat;
  palette: ForgePalette;
  tier: ForgeTier;
  onFirstFrame: () => void;
  // The first 60 frames averaged over 20ms: drop to the low tier for this page view
  onSlow: () => void;
};

// A gentler resting turn than the prototype's −0.45 rad, so the HTML card's
// footing on the face reads well; the pointer turns it ±0.55 rad as there.
const REST_YAW = -0.25;
const TURN_YAW = 0.55;
// The bar's centre lands where AnvilStatic draws it (stage units).
const BAR_CENTRE = { x: 343, y: 265 };
// Smaller than the prototype (which fills a window) so the base clears the
// stage bottom when seen from the prototype's slightly raised camera.
const FORGE_SCALE = 0.86;
const STRIKE_GAP_MS = 250;
const SLOW_FRAME_MS = 20;

export default function ForgeWorld({ heat, palette, tier, onFirstFrame, onSlow }: ForgeWorldProps) {
  const parts = useMemo(() => buildAnvil(), []);
  useEffect(() => () => parts.geometry.dispose(), [parts]);

  const forge = useRef<Group>(null);
  const anvilMesh = useRef<Mesh>(null);
  const barMesh = useRef<Mesh>(null);
  const sparks = useRef<SparksHandle>(null);
  const fx = useMemo<ForgeFx>(() => ({ time: 0, flash: 0 }), []);
  const state = useMemo(
    () => ({
      pointer: new Vector2(),
      // Where the pointer is, −1…1 across the window, for the turn
      turn: { x: 0, y: 0 },
      lastStrike: 0,
      nextStrike: 2.6,
      frames: 0,
      slowSum: 0,
      slowCount: 0,
      measured: false,
    }),
    [],
  );
  // The connectors' contact points on the anvil (bar ends, horn tip, heel), in
  // forge-group units, projected every frame into heat.anchors (stage units).
  const anchorPoints = useMemo(() => {
    const { bar } = parts;
    return [
      new Vector3(bar.x - bar.width / 2, bar.y, bar.depth / 2),
      new Vector3(bar.x + bar.width / 2, bar.y, bar.depth / 2),
      new Vector3(...parts.frontPoint(2, 57)),
      new Vector3(...parts.frontPoint(336, 80)),
    ];
  }, [parts]);
  const projected = useMemo(() => new Vector3(), []);
  useEffect(() => () => heat.anchors.set(restAnchors()), [heat]);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const canvas = useThree((s) => s.gl.domElement);

  // The prototype's camera (fov 32 from (0, 1.5, 9) looking at (0, 0.3, 0)),
  // shifted with a view offset so the bar sits where the stage contract puts it.
  useLayoutEffect(() => {
    camera.fov = 32;
    camera.position.set(0, 1.5, 9);
    camera.lookAt(0, 0.3, 0);
    camera.aspect = FORGE_STAGE_UNITS.w / FORGE_STAGE_UNITS.h;
    camera.clearViewOffset();
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const at = new Vector3(parts.bar.x, parts.bar.y, 0)
      .multiplyScalar(FORGE_SCALE)
      .applyEuler(new Euler(0, REST_YAW, 0))
      .project(camera);
    const want = { x: (BAR_CENTRE.x / FORGE_STAGE_UNITS.w) * 2 - 1, y: 1 - (BAR_CENTRE.y / FORGE_STAGE_UNITS.h) * 2 };
    const w = camera.aspect;
    camera.setViewOffset(w, 1, ((at.x - want.x) / 2) * w, (want.y - at.y) / 2, w, 1);
  }, [camera, parts]);

  // Strikes: a burst of sparks and a flash of heat, power following the heat.
  const strike = useCallback(
    (x?: number) => {
      sparks.current?.spawn(70, 1.5 * Math.max(0.25, heat.heat / 4), x);
      fx.flash = 1;
    },
    [heat, fx],
  );

  // Input without R3F's event system (it is switched off, so it adds no wheel
  // or pointer listeners): the pointer turn reads window-relative coordinates,
  // and clicks raycast from client coordinates against the canvas's on-screen
  // box, which already includes the CSS zoom, so they land at any scale.
  useEffect(() => {
    const raycaster = new Raycaster();
    const hitTest = (event: MouseEvent) => {
      const box = canvas.getBoundingClientRect();
      state.pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1);
      raycaster.setFromCamera(state.pointer, camera);
      const targets = [anvilMesh.current, barMesh.current].filter((m): m is Mesh => m !== null);
      return raycaster.intersectObjects(targets, false)[0];
    };
    const onClick = (event: MouseEvent) => {
      const hit = hitTest(event);
      if (!hit || !forge.current) return;
      const now = performance.now();
      if (now - state.lastStrike < STRIKE_GAP_MS) return;
      state.lastStrike = now;
      const local = forge.current.worldToLocal(hit.point.clone());
      const half = parts.bar.width / 2;
      strike(Math.min(Math.max(local.x, parts.bar.x - half), parts.bar.x + half));
    };
    const onHover = (event: PointerEvent) => {
      canvas.style.cursor = hitTest(event) ? "pointer" : "";
    };
    const onMove = (event: PointerEvent) => {
      state.turn.x = (event.clientX / window.innerWidth) * 2 - 1;
      state.turn.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    canvas.addEventListener("click", onClick);
    canvas.addEventListener("pointermove", onHover, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      canvas.removeEventListener("click", onClick);
      canvas.removeEventListener("pointermove", onHover);
      window.removeEventListener("pointermove", onMove);
    };
  }, [camera, canvas, parts, state, strike]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    fx.time += dt;
    fx.flash = Math.max(0, fx.flash - dt * 2.2);

    const group = forge.current;
    if (group) {
      const ease = 1 - Math.pow(0.95, dt * 60);
      const yaw = REST_YAW + state.turn.x * TURN_YAW + Math.sin(fx.time * 0.35) * 0.06;
      group.rotation.y += (yaw - group.rotation.y) * ease;
      group.rotation.x += (state.turn.y * 0.08 - group.rotation.x) * ease;
      group.updateMatrixWorld();
      anchorPoints.forEach((point, i) => {
        projected.copy(point).applyMatrix4(group.matrixWorld).project(camera);
        heat.anchors[i * 2] = ((projected.x + 1) / 2) * FORGE_STAGE_UNITS.w;
        heat.anchors[i * 2 + 1] = ((1 - projected.y) / 2) * FORGE_STAGE_UNITS.h;
      });
    }

    // The prototype's hammer strike every 2.4–4s, only while the bar is near white-hot.
    if (heat.heat >= 3.5) {
      state.nextStrike -= dt;
      if (state.nextStrike <= 0) {
        strike();
        state.nextStrike = 2.4 + Math.random() * 1.6;
      }
    }

    state.frames++;
    if (state.frames === 2) onFirstFrame();
    // Frame times over the first 60 frames after a short warm-up, ignoring
    // gaps from a paused loop.
    if (!state.measured && state.frames > 5 && delta < 0.1) {
      state.slowSum += delta * 1000;
      state.slowCount++;
      if (state.slowCount === 60) {
        state.measured = true;
        if (state.slowSum / 60 > SLOW_FRAME_MS) onSlow();
      }
    }
  });

  return (
    <>
      <ForgeLighting palette={palette} />
      <group ref={forge} rotation-y={REST_YAW} scale={FORGE_SCALE}>
        <Anvil parts={parts} palette={palette} meshRef={anvilMesh} />
        <HotBar parts={parts} palette={palette} heat={heat} fx={fx} meshRef={barMesh} />
        <Sparks ref={sparks} parts={parts} palette={palette} heat={heat} limit={tier === "full" ? SPARK_POOL : SPARK_POOL / 2} />
      </group>
    </>
  );
}
