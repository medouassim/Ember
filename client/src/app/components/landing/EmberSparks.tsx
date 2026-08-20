"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

// Small glowing "ember" particles drifting slowly — Ember's signature
// background motion, distinct from COOD's floating code/icon atmosphere.
type Spark = {
  top: string;
  left?: string;
  right?: string;
  size: number;
  duration: number;
  delay: number;
  driftY: number;
  opacity: number;
};

const SPARKS: Spark[] = [
  { top: "20%", left: "10%", size: 3, duration: 5, delay: 0, driftY: 30, opacity: 0.6 },
  { top: "65%", left: "16%", size: 2, duration: 6.5, delay: 1.2, driftY: 24, opacity: 0.4 },
  { top: "40%", left: "6%", size: 4, duration: 7, delay: 0.6, driftY: 36, opacity: 0.5 },
  { top: "15%", right: "12%", size: 3, duration: 5.5, delay: 0.9, driftY: 28, opacity: 0.55 },
  { top: "55%", right: "8%", size: 2, duration: 6, delay: 1.6, driftY: 22, opacity: 0.4 },
  { top: "78%", right: "18%", size: 3, duration: 6.8, delay: 0.3, driftY: 32, opacity: 0.5 },
  { top: "30%", left: "22%", size: 2, duration: 5.2, delay: 1.8, driftY: 20, opacity: 0.35 },
  { top: "70%", right: "24%", size: 2, duration: 7.2, delay: 0.5, driftY: 26, opacity: 0.4 },
];

export default function EmberSparks() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const nodes = gsap.utils.toArray<HTMLElement>(".ember-spark");
    nodes.forEach((node, i) => {
      const s = SPARKS[i];
      gsap.to(node, {
        y: `-=${s.driftY}`,
        opacity: s.opacity * 0.3,
        duration: s.duration,
        delay: s.delay,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    });
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {SPARKS.map((s, i) => (
        <div
          key={i}
          className="ember-spark absolute rounded-full"
          style={{
            top: s.top,
            left: s.left,
            right: s.right,
            width: `${s.size}px`,
            height: `${s.size}px`,
            opacity: s.opacity,
            background: "radial-gradient(circle, #FFC145, #FF5E1A 70%)",
            boxShadow: "0 0 6px 1px rgba(255,140,30,0.5)",
          }}
        />
      ))}
    </div>
  );
}