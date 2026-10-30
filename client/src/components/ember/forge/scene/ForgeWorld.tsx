/* eslint-disable react-hooks/immutability -- three.js objects (camera, scene, buffers) are mutated in effects and the frame loop by design, outside React render */
import { useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Euler, Raycaster, Vector2, Vector3, type Group, type Mesh, type PerspectiveCamera } from "three";
import type { ForgeHeat } from "../forgeHeat";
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
  // False while the stage is scrolled away: the anvil goes back to its rest angle
  onScreen: boolean;
  onFirstFrame: () => void;
  // The first 60 frames averaged over 20ms: drop to the low tier for this page view
  onSlow: () => void;
};

// A gentler resting turn than the prototype's −0.45 rad, so the HTML card's
// footing on the face reads well.
const REST_YAW = -0.25;
// Dragging turns it around that rest angle: about 1:1 with the pointer (a point
// on the anvil's front follows it), within ±0.6 rad of yaw and ±0.12 rad of
// pitch, past which a rubber band gives a little and springs back.
const YAW_LIMIT = 0.6;
const PITCH_LIMIT = 0.12;
const RUBBER = 0.35;
const RUBBER_MAX = 0.15;
// Light smoothing (time constant, about 30ms to 63%) and a short inertia glide.
const FOLLOW_TAU = 0.03;
const GLIDE_TAU = 0.15;
const SPRING_TAU = 0.08;
// Less than this between press and release is a click, which strikes.
const CLICK_SLOP_PX = 5;
// Half the anvil's width in stage units (silhouette x 153–487): the radius that
// makes the drag 1:1.
const DRAG_RADIUS_UNITS = 167;
// The bar's centre lands where AnvilStatic draws it (stage units).
const BAR_CENTRE = { x: 343, y: 265 };
// Smaller than the prototype (which fills a window) so the base clears the
// stage bottom when seen from the prototype's slightly raised camera.
const FORGE_SCALE = 0.86;
const STRIKE_GAP_MS = 250;
const SLOW_FRAME_MS = 20;

export default function ForgeWorld({ heat, palette, tier, onScreen, onFirstFrame, onSlow }: ForgeWorldProps) {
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
      // The turn, as offsets from the rest angle: where it is, where it's going,
      // and the glide's velocity (rad/s) after a release
      yaw: 0,
      pitch: 0,
      targetYaw: 0,
      targetPitch: 0,
      velocityYaw: 0,
      velocityPitch: 0,
      drag: null as null | { id: number; x: number; y: number; yaw: number; pitch: number; radius: number; moved: number; lastT: number },
      lastStrike: 0,
      nextStrike: 2.6,
      frames: 0,
      slowSum: 0,
      slowCount: 0,
      measured: false,
    }),
    [],
  );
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
  // listener): pointer events with capture on the canvas only. Positions come
  // from client coordinates against the canvas's on-screen box, which already
  // includes the CSS zoom, so drags and clicks map correctly at any scale.
  useEffect(() => {
    const raycaster = new Raycaster();
    const hitTest = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      state.pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1);
      raycaster.setFromCamera(state.pointer, camera);
      const targets = [anvilMesh.current, barMesh.current].filter((m): m is Mesh => m !== null);
      return raycaster.intersectObjects(targets, false)[0];
    };
    // A soft stop: free inside the limit, then a stiffening give.
    const rubber = (value: number, limit: number) => {
      const over = Math.abs(value) - limit;
      if (over <= 0) return value;
      return Math.sign(value) * (limit + Math.min(over * RUBBER, RUBBER_MAX));
    };
    const strikeAt = (event: PointerEvent) => {
      const hit = hitTest(event);
      if (!hit || !forge.current) return;
      const now = performance.now();
      if (now - state.lastStrike < STRIKE_GAP_MS) return;
      state.lastStrike = now;
      const local = forge.current.worldToLocal(hit.point.clone());
      const half = parts.bar.width / 2;
      strike(Math.min(Math.max(local.x, parts.bar.x - half), parts.bar.x + half));
    };

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0 || state.drag) return;
      // Stops text selection and native drag; this is a press, not a scroll.
      event.preventDefault();
      canvas.setPointerCapture(event.pointerId);
      const box = canvas.getBoundingClientRect();
      state.drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        yaw: state.targetYaw,
        pitch: state.targetPitch,
        radius: (DRAG_RADIUS_UNITS / FORGE_STAGE_UNITS.w) * box.width,
        moved: 0,
        lastT: event.timeStamp,
      };
      state.velocityYaw = state.velocityPitch = 0;
      canvas.style.cursor = "grabbing";
    };
    const onMove = (event: PointerEvent) => {
      const drag = state.drag;
      if (!drag || event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
      const yaw = rubber(drag.yaw + dx / drag.radius, YAW_LIMIT);
      const pitch = rubber(drag.pitch + dy / drag.radius, PITCH_LIMIT);
      const dt = Math.max((event.timeStamp - drag.lastT) / 1000, 0.001);
      // Smoothed release velocity for the glide
      state.velocityYaw = state.velocityYaw * 0.6 + ((yaw - state.targetYaw) / dt) * 0.4;
      state.velocityPitch = state.velocityPitch * 0.6 + ((pitch - state.targetPitch) / dt) * 0.4;
      state.targetYaw = yaw;
      state.targetPitch = pitch;
      drag.lastT = event.timeStamp;
    };
    const onUp = (event: PointerEvent) => {
      const drag = state.drag;
      if (!drag || event.pointerId !== drag.id) return;
      state.drag = null;
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      canvas.style.cursor = "grab";
      // Held still before letting go: no glide.
      if (event.timeStamp - drag.lastT > 80) state.velocityYaw = state.velocityPitch = 0;
      if (drag.moved < CLICK_SLOP_PX) {
        state.velocityYaw = state.velocityPitch = 0;
        strikeAt(event);
      }
    };
    const onCancel = (event: PointerEvent) => {
      if (state.drag?.id !== event.pointerId) return;
      state.drag = null;
      state.velocityYaw = state.velocityPitch = 0;
      canvas.style.cursor = "grab";
    };

    canvas.style.cursor = "grab";
    canvas.style.userSelect = "none";
    canvas.style.setProperty("-webkit-user-select", "none");
    canvas.style.setProperty("-webkit-user-drag", "none");
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onCancel);
    canvas.addEventListener("lostpointercapture", onCancel);
    return () => {
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      canvas.removeEventListener("lostpointercapture", onCancel);
    };
  }, [camera, canvas, parts, state, strike]);

  // Scrolled away: back to the rest angle (the loop is paused, so set it here).
  useEffect(() => {
    if (onScreen) return;
    state.drag = null;
    state.yaw = state.pitch = state.targetYaw = state.targetPitch = 0;
    state.velocityYaw = state.velocityPitch = 0;
    forge.current?.rotation.set(0, REST_YAW, 0);
  }, [onScreen, state]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    fx.time += dt;
    fx.flash = Math.max(0, fx.flash - dt * 2.2);

    const group = forge.current;
    if (group) {
      if (!state.drag) {
        // The glide after a release, then a spring back from past the limits.
        state.targetYaw += state.velocityYaw * dt;
        state.targetPitch += state.velocityPitch * dt;
        const decay = Math.exp(-dt / GLIDE_TAU);
        state.velocityYaw *= decay;
        state.velocityPitch *= decay;
        const spring = 1 - Math.exp(-dt / SPRING_TAU);
        for (const [key, velocity, limit] of [
          ["targetYaw", "velocityYaw", YAW_LIMIT],
          ["targetPitch", "velocityPitch", PITCH_LIMIT],
        ] as const) {
          const value = state[key];
          if (Math.abs(value) > limit) {
            state[velocity] = 0;
            state[key] = value + (Math.sign(value) * limit - value) * spring;
          }
        }
      }
      const follow = 1 - Math.exp(-dt / FOLLOW_TAU);
      state.yaw += (state.targetYaw - state.yaw) * follow;
      state.pitch += (state.targetPitch - state.pitch) * follow;
      // The prototype's slow idle sway stays on top of the turn.
      group.rotation.y = REST_YAW + state.yaw + Math.sin(fx.time * 0.35) * 0.06;
      group.rotation.x = state.pitch;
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
      <group ref={forge} name="forge" rotation-y={REST_YAW} scale={FORGE_SCALE}>
        <Anvil parts={parts} palette={palette} meshRef={anvilMesh} />
        <HotBar parts={parts} palette={palette} heat={heat} fx={fx} meshRef={barMesh} />
        <Sparks ref={sparks} parts={parts} palette={palette} heat={heat} limit={tier === "full" ? SPARK_POOL : SPARK_POOL / 2} />
      </group>
    </>
  );
}
