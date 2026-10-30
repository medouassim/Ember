"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "../gsapClient";
import {
  FORGE_CONNECTOR_ENDS,
  FORGE_FINAL_HEAT,
  FORGE_MIN_SCALE,
  FORGE_PIN_PAD_Y,
  FORGE_SCENE_WIDTH,
  FORGE_SCROLLBAR_ALLOWANCE,
  FORGE_SECTION_PAD_X,
  FORGE_STAGE_UNITS,
} from "./forgeGeometry";
import { createForgeHeat, ForgeHeatContext, type ForgeMode } from "./forgeHeat";

// Lays out and plays "How it works" over ForgeSection's server-rendered final
// state, and owns the shared heat (forgeHeat.tsx). From the four-corner
// composition's measured full size it decides, per viewport (gsap.matchMedia):
// - pinned (fits at FORGE_MIN_SCALE or more, fine pointer): the corners,
//   scaled to fit with CSS zoom; step 1 arrives as the section approaches,
//   then the pin scrubs the heat and steps 2–4 over 150% of the viewport
//   height, and scrolling back plays it in reverse
// - static corners (the same, under reduced motion): the final state, scaled
// - static sketch (doesn't fit, touch screens, or reduced motion when it
//   doesn't fit): steps 1–2 above the anvil and 3–4 below, final state
// Only opacity, transforms, stroke drawing and the heat variables animate.
type ForgeStoryProps = {
  children: React.ReactNode;
};

const HIDDEN = { opacity: 0, y: 24 };
const SHOWN = { opacity: 1, y: 0, ease: "power2.out" };
const UNDRAWN = { drawSVG: "0% 0%" };
const DRAWN = { drawSVG: "0% 100%" };
// Where the card's rise ends, as pin progress (its tween runs 66–80).
const CARD_LANDING = 0.8;

// Position of `el` inside `ancestor`, ignoring transforms (so it holds
// mid-animation). Offsets inside the zoomed composition are all in its own
// coordinates, like the connector SVG's viewBox, so the lines match at any zoom.
function offsetIn(el: HTMLElement, ancestor: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== ancestor) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

export default function ForgeStory({ children }: ForgeStoryProps) {
  const scope = useRef<HTMLDivElement>(null);
  const [heat] = useState(createForgeHeat);

  useGSAP(
    () => {
      const root = scope.current!;
      const q = gsap.utils.selector(root);
      const fit = root.querySelector<HTMLElement>("[data-forge-fit]")!;
      const body = q("[data-forge-scene-body]")[0] as HTMLElement;
      const anvil = q("[data-forge-anvil]")[0] as HTMLElement;
      const svg = root.querySelector<SVGSVGElement>("[data-forge-connectors]")!;
      const steps = q("[data-forge-step]") as HTMLElement[];
      const lines = [...root.querySelectorAll<SVGPathElement>("[data-forge-connector]")];
      const dots = [...root.querySelectorAll<SVGCircleElement>("[data-forge-connector-dot]")];
      const stageEl = anvil.firstElementChild as HTMLElement;
      const card = q("[data-forge-card]");
      const glow = q("[data-forge-card-glow]");

      const write = () => {
        root.style.setProperty("--forge-heat", heat.heat.toFixed(3));
        root.style.setProperty("--forge-progress", heat.progress.toFixed(3));
      };
      const setHeat = (value: number, progress: number) => {
        heat.heat = value;
        heat.progress = progress;
        write();
      };
      // Tells ForgeStage (and the 3D scene) which version shows and at what zoom.
      const publish = (mode: ForgeMode, zoom: number) => {
        if (heat.mode === mode && heat.zoom === zoom) return;
        heat.mode = mode;
        heat.zoom = zoom;
        heat.notify();
      };

      // The four-corner composition's height at full size (scale 1), whatever
      // the current layout. Synchronous, so nothing paints in between.
      const measureFullHeight = () => {
        const layout = root.dataset.layout;
        const { width, zoom } = fit.style;
        root.dataset.layout = "corners";
        fit.style.width = `${FORGE_SCENE_WIDTH}px`;
        fit.style.zoom = "1";
        const height = fit.offsetHeight;
        fit.style.width = width;
        fit.style.zoom = zoom;
        if (layout) root.dataset.layout = layout;
        else delete root.dataset.layout;
        return height;
      };

      // Viewports where the composition fits at FORGE_MIN_SCALE or more.
      const fitsQuery = (fullHeight: number) => {
        const minWidth = Math.ceil(FORGE_SCENE_WIDTH * FORGE_MIN_SCALE) + 2 * FORGE_SECTION_PAD_X + FORGE_SCROLLBAR_ALLOWANCE;
        const minHeight = Math.ceil(fullHeight * FORGE_MIN_SCALE) + 2 * FORGE_PIN_PAD_Y;
        return `(min-width: ${minWidth}px) and (min-height: ${minHeight}px)`;
      };

      // The width available to the scene: the section's content box. Not the
      // root's, which ScrollTrigger still holds at its old pinned width when
      // refreshInit fires after a resize.
      const section = root.closest("section")!;
      const availableWidth = () => {
        const { paddingLeft, paddingRight } = getComputedStyle(section);
        return section.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
      };

      const scaleToFit = (fullHeight: number) => {
        const scale = Math.max(
          FORGE_MIN_SCALE,
          Math.min(1, availableWidth() / FORGE_SCENE_WIDTH, (window.innerHeight - 2 * FORGE_PIN_PAD_Y) / fullHeight),
        );
        fit.style.width = `${FORGE_SCENE_WIDTH}px`;
        fit.style.zoom = String(scale);
        return scale;
      };
      const unscale = () => {
        fit.style.removeProperty("width");
        fit.style.removeProperty("zoom");
      };

      // Each connector runs from its step to its point on the anvil
      // (FORGE_CONNECTOR_ENDS). Corners: from the inner end of the step's top
      // border, as a horizontal S-curve. Sketch: from under steps 1–2 and from
      // the middle of 3–4's top border, as a vertical S-curve.
      const layoutConnectors = (corners: boolean) => {
        svg.setAttribute("viewBox", `0 0 ${body.offsetWidth} ${body.offsetHeight}`);
        // The stage itself, not the anvil block: the block may have room above it for the card.
        const stage = offsetIn(stageEl, body);
        steps.forEach((step, i) => {
          const at = offsetIn(step, body);
          const [ux, uy] = FORGE_CONNECTOR_ENDS[i];
          const ex = stage.x + (ux / FORGE_STAGE_UNITS.w) * stageEl.offsetWidth;
          const ey = stage.y + (uy / FORGE_STAGE_UNITS.h) * stageEl.offsetHeight;
          // Each line ends on a small dot just outside the anvil, so turning the
          // 3D anvil never leaves it hanging.
          dots[i].setAttribute("cx", String(ex));
          dots[i].setAttribute("cy", String(ey));
          dots[i].setAttribute("r", "3");
          if (corners) {
            const sx = i % 2 === 0 ? at.x + step.offsetWidth : at.x;
            const sy = at.y + 1.5;
            const mx = (sx + ex) / 2;
            lines[i].setAttribute("d", `M${sx} ${sy} C${mx} ${sy} ${mx} ${ey} ${ex} ${ey}`);
          } else {
            const sx = at.x + step.offsetWidth / 2;
            const sy = i < 2 ? at.y + step.offsetHeight + 8 : at.y + 1.5;
            const my = (sy + ey) / 2;
            lines[i].setAttribute("d", `M${sx} ${sy} C${sx} ${my} ${ex} ${my} ${ex} ${ey}`);
          }
        });
      };

      // The card's cooling edge (forge.css) plays when the pin crosses the
      // landing point going forward, and resets when it goes back above it.
      const cardEl = card[0] as HTMLElement;
      let landed = false;
      const watchLanding = (progress: number) => {
        if (progress >= CARD_LANDING && !landed) {
          landed = true;
          cardEl.classList.add("forge-card-cooling");
        } else if (progress < CARD_LANDING && landed) {
          landed = false;
          cardEl.classList.remove("forge-card-cooling");
        }
      };

      // Pinned: the pin opens with the heat rising toward step 2.
      const playPinned = () => {
        setHeat(0, 0);
        gsap
          .timeline({
            scrollTrigger: { trigger: root, start: "top 85%", end: "top 25%", scrub: 0.6, invalidateOnRefresh: true },
          })
          .fromTo(steps[0], HIDDEN, SHOWN)
          .fromTo(lines[0], UNDRAWN, { ...DRAWN, ease: "none" }, 0.3)
          .fromTo(dots[0], { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.9);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "+=150%",
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            // Measured before TempLanding's triggers, even when matchMedia recreates it later.
            refreshPriority: 1,
          },
          onUpdate: () => {
            heat.progress = tl.progress();
            write();
            watchLanding(heat.progress);
          },
        });
        // Positions are % of the pin.
        tl.fromTo(heat, { heat: 0 }, { heat: 4, duration: 30, ease: "power1.in" }, 0)
          .fromTo(steps[1], HIDDEN, { ...SHOWN, duration: 12 }, 18)
          .fromTo(lines[1], UNDRAWN, { ...DRAWN, duration: 12 }, 18)
          .fromTo(dots[1], { opacity: 0 }, { opacity: 1, duration: 1 }, 30)
          .fromTo(heat, { heat: 4 }, { heat: 2, duration: 17, ease: "power1.inOut", immediateRender: false }, 38)
          .fromTo(steps[2], HIDDEN, { ...SHOWN, duration: 12 }, 42)
          .fromTo(lines[2], UNDRAWN, { ...DRAWN, duration: 12 }, 42)
          .fromTo(dots[2], { opacity: 0 }, { opacity: 1, duration: 1 }, 54)
          .fromTo(heat, { heat: 2 }, { heat: 1, duration: 25, ease: "power1.out", immediateRender: false }, 55)
          .fromTo(steps[3], HIDDEN, { ...SHOWN, duration: 12 }, 58)
          .fromTo(lines[3], UNDRAWN, { ...DRAWN, duration: 12 }, 60)
          .fromTo(dots[3], { opacity: 0 }, { opacity: 1, duration: 1 }, 72)
          .fromTo(card, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 14, ease: "power2.out" }, 66)
          .fromTo(glow, { opacity: 0 }, { opacity: 1, duration: 14 }, 68)
          // Hold the final state until the pin ends.
          .set({}, {}, 100);
      };

      let mm: gsap.MatchMedia | null = null;
      let fullHeight = 0;

      const setup = () => {
        mm?.revert();
        fullHeight = measureFullHeight();
        mm = gsap.matchMedia();
        mm.add(
          { fits: fitsQuery(fullHeight), fine: "(pointer: fine)", reduce: "(prefers-reduced-motion: reduce)" },
          (context) => {
            const { fits, fine, reduce } = context.conditions!;
            const corners = fits && fine;
            const pinned = corners && !reduce;
            root.dataset.layout = corners ? "corners" : "sketch";
            root.dataset.mode = pinned ? "pinned" : "static";

            const relayout = () => {
              let zoom = 1;
              if (corners) zoom = scaleToFit(fullHeight);
              else unscale();
              layoutConnectors(corners);
              publish(pinned ? "pinned" : "static", zoom);
            };
            relayout();

            let resize: ResizeObserver | null = null;
            if (pinned) {
              // Rescale and re-lay the connectors before ScrollTrigger re-measures.
              ScrollTrigger.addEventListener("refreshInit", relayout);
              playPinned();
            } else {
              setHeat(FORGE_FINAL_HEAT, 1);
              resize = new ResizeObserver(relayout);
              resize.observe(root);
            }

            // GSAP now holds the start state; lift the pre-paint guard.
            root.classList.remove("forge-guarded");

            return () => {
              cardEl.classList.remove("forge-card-cooling");
              landed = false;
              resize?.disconnect();
              ScrollTrigger.removeEventListener("refreshInit", relayout);
              root.style.removeProperty("--forge-heat");
              root.style.removeProperty("--forge-progress");
            };
          },
        );
      };
      setup();

      // Font swaps change the composition's height: re-measure, and rebuild
      // the thresholds if it changed (otherwise just re-measure the triggers).
      let alive = true;
      document.fonts?.ready.then(() => {
        if (!alive) return;
        if (measureFullHeight() !== fullHeight) setup();
        else ScrollTrigger.refresh();
      });

      return () => {
        alive = false;
        mm?.revert();
      };
    },
    { scope },
  );

  return (
    <ForgeHeatContext value={heat}>
      <div ref={scope} className="forge-scene forge-guarded border-t border-forge-line pt-16 pb-20">
        <div data-forge-fit className="mx-auto">
          {children}
        </div>
      </div>
    </ForgeHeatContext>
  );
}
