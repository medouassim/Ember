"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "../gsapClient";
import { FORGE_CONNECTOR_ENDS, FORGE_FINAL_HEAT, FORGE_SCENE_QUERY, FORGE_STAGE_UNITS } from "./forgeGeometry";
import { createForgeHeat, ForgeHeatContext } from "./forgeHeat";

// Plays "How it works" over ForgeSection's server-rendered final state, and
// owns the shared heat (forgeHeat.tsx). Three branches (gsap.matchMedia):
// - pinned (four-corner layout and a fine pointer): step 1 arrives as the
//   section approaches, then the pin scrubs the heat and steps 2–4 over 150%
//   of the viewport height, and scrolling back plays it in reverse
// - plays once (stacked layout, or four corners on a touch screen): steps
//   reveal as they enter, the anvil heats and the card rises when it enters
// - reduced motion: the final state, no pin and no animation
// Only opacity, transforms, stroke drawing and the heat variables change.
type ForgeStoryProps = {
  children: React.ReactNode;
};

const HIDDEN = { opacity: 0, y: 24 };
const SHOWN = { opacity: 1, y: 0, ease: "power2.out" };
const UNDRAWN = { drawSVG: "0% 0%" };
const DRAWN = { drawSVG: "0% 100%" };

// Position of `el` inside `ancestor`, ignoring transforms (so it holds mid-animation).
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
      const body = q("[data-forge-scene-body]")[0] as HTMLElement;
      const anvil = q("[data-forge-anvil]")[0] as HTMLElement;
      const svg = root.querySelector<SVGSVGElement>("[data-forge-connectors]")!;
      const steps = q("[data-forge-step]") as HTMLElement[];
      const lines = [...root.querySelectorAll<SVGPathElement>("[data-forge-connector]")];
      const heatLines = q("[data-forge-heatline]");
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

      // Each connector runs from the inner end of its step's top border to its
      // point on the anvil (FORGE_CONNECTOR_ENDS), drawn as an S-curve.
      const layoutConnectors = () => {
        svg.setAttribute("viewBox", `0 0 ${body.offsetWidth} ${body.offsetHeight}`);
        const stage = offsetIn(anvil, body);
        steps.forEach((step, i) => {
          const at = offsetIn(step, body);
          const sx = i % 2 === 0 ? at.x + step.offsetWidth : at.x;
          const sy = at.y + 1.5;
          const [ux, uy] = FORGE_CONNECTOR_ENDS[i];
          const ex = stage.x + (ux / FORGE_STAGE_UNITS.w) * anvil.offsetWidth;
          const ey = stage.y + (uy / FORGE_STAGE_UNITS.h) * anvil.offsetHeight;
          const mx = (sx + ex) / 2;
          lines[i].setAttribute("d", `M${sx} ${sy} C${mx} ${sy} ${mx} ${ey} ${ex} ${ey}`);
        });
      };

      // Pinned: the pin opens with the heat rising toward step 2.
      const playPinned = () => {
        setHeat(0, 0);
        gsap
          .timeline({
            scrollTrigger: { trigger: root, start: "top 85%", end: "top 25%", scrub: 0.6, invalidateOnRefresh: true },
          })
          .fromTo(steps[0], HIDDEN, SHOWN)
          .fromTo(lines[0], UNDRAWN, { ...DRAWN, ease: "none" }, 0.3);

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
          },
        });
        // Positions are % of the pin.
        tl.fromTo(heat, { heat: 0 }, { heat: 4, duration: 30, ease: "power1.in" }, 0)
          .fromTo(steps[1], HIDDEN, { ...SHOWN, duration: 12 }, 18)
          .fromTo(lines[1], UNDRAWN, { ...DRAWN, duration: 12 }, 18)
          .fromTo(heat, { heat: 4 }, { heat: 2, duration: 17, ease: "power1.inOut", immediateRender: false }, 38)
          .fromTo(steps[2], HIDDEN, { ...SHOWN, duration: 12 }, 42)
          .fromTo(lines[2], UNDRAWN, { ...DRAWN, duration: 12 }, 42)
          .fromTo(heat, { heat: 2 }, { heat: 1, duration: 25, ease: "power1.out", immediateRender: false }, 55)
          .fromTo(steps[3], HIDDEN, { ...SHOWN, duration: 12 }, 58)
          .fromTo(lines[3], UNDRAWN, { ...DRAWN, duration: 12 }, 60)
          .fromTo(card, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 14, ease: "power2.out" }, 66)
          .fromTo(glow, { opacity: 0 }, { opacity: 1, duration: 14 }, 68)
          // Hold the final state until the pin ends.
          .set({}, {}, 100);
      };

      // Four corners without a pin (touch screens): one sequence once the scene enters.
      const playSceneOnce = () => {
        setHeat(0, 0);
        const tl = gsap.timeline({
          defaults: { duration: 0.5 },
          scrollTrigger: { trigger: body, start: "top 70%", once: true },
          onUpdate: () => {
            heat.progress = tl.progress();
            write();
          },
        });
        tl.fromTo(steps[0], HIDDEN, SHOWN, 0)
          .fromTo(lines[0], UNDRAWN, DRAWN, 0.2)
          .fromTo(heat, { heat: 0 }, { heat: 4, duration: 0.6, ease: "power1.in" }, 0.4)
          .fromTo(steps[1], HIDDEN, SHOWN, 0.6)
          .fromTo(lines[1], UNDRAWN, DRAWN, 0.8)
          .fromTo(heat, { heat: 4 }, { heat: 2, duration: 0.4, immediateRender: false }, 1.1)
          .fromTo(steps[2], HIDDEN, SHOWN, 1.2)
          .fromTo(lines[2], UNDRAWN, DRAWN, 1.4)
          .fromTo(heat, { heat: 2 }, { heat: 1, duration: 0.4, immediateRender: false }, 1.6)
          .fromTo(steps[3], HIDDEN, SHOWN, 1.7)
          .fromTo(lines[3], UNDRAWN, DRAWN, 1.9)
          .fromTo(card, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, 2)
          .fromTo(glow, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 2.1);
      };

      // Stacked: each step and its heat-line segment as it enters, then the
      // anvil's heat sequence and the card when the anvil itself enters.
      const playStacked = () => {
        setHeat(0, 0);
        steps.forEach((step, i) => {
          gsap
            .timeline({ scrollTrigger: { trigger: step, start: "top 85%", once: true } })
            .fromTo(step, HIDDEN, { ...SHOWN, duration: 0.5 })
            .fromTo(heatLines[i], { scaleY: 0 }, { scaleY: 1, duration: 0.6, ease: "power1.inOut" }, 0.1);
        });
        const tl = gsap.timeline({
          scrollTrigger: { trigger: anvil, start: "top 75%", once: true },
          onUpdate: () => {
            heat.progress = tl.progress();
            write();
          },
        });
        tl.fromTo(heat, { heat: 0 }, { heat: 4, duration: 0.6, ease: "power1.in" })
          .fromTo(heat, { heat: 4 }, { heat: 2, duration: 0.4, ease: "none", immediateRender: false })
          .fromTo(heat, { heat: 2 }, { heat: 1, duration: 0.4, ease: "none", immediateRender: false })
          .fromTo(card, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, "-=0.2")
          .fromTo(glow, { opacity: 0 }, { opacity: 1, duration: 0.6 }, "<");
      };

      const mm = gsap.matchMedia();
      mm.add(
        { scene: FORGE_SCENE_QUERY, fine: "(pointer: fine)", reduce: "(prefers-reduced-motion: reduce)" },
        (context) => {
          const { scene, fine, reduce } = context.conditions!;
          const resize = scene ? new ResizeObserver(layoutConnectors) : null;
          if (scene) {
            layoutConnectors();
            // Re-lay the connectors before ScrollTrigger re-measures the drawn lengths.
            if (!reduce) ScrollTrigger.addEventListener("refreshInit", layoutConnectors);
            else resize?.observe(body);
          }

          if (reduce) setHeat(FORGE_FINAL_HEAT, 1);
          else if (scene && fine) playPinned();
          else if (scene) playSceneOnce();
          else playStacked();

          // GSAP now holds the start state; lift the pre-paint guard.
          root.classList.remove("forge-guarded");

          return () => {
            resize?.disconnect();
            ScrollTrigger.removeEventListener("refreshInit", layoutConnectors);
            root.style.removeProperty("--forge-heat");
            root.style.removeProperty("--forge-progress");
          };
        },
      );

      // Font swaps change text heights; measure again once they have loaded.
      let alive = true;
      document.fonts?.ready.then(() => {
        if (alive) ScrollTrigger.refresh();
      });

      return () => {
        alive = false;
        mm.revert();
      };
    },
    { scope },
  );

  return (
    <ForgeHeatContext value={heat}>
      <div ref={scope} className="forge-scene forge-guarded border-t border-forge-line pt-16 pb-20">
        {children}
      </div>
    </ForgeHeatContext>
  );
}
