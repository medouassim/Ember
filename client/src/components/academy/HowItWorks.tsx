"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { JSX } from "react";
gsap.registerPlugin(ScrollTrigger, useGSAP);

// Feature icons — generic product-mechanic glyphs, distinct from the
// anime-universe icon set used on the path cards.
function IconCompass() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <circle cx="12" cy="12" r="9" />
      <path d="M14.5 9.5l-2 5-5 2 2-5z" />
    </svg>
  );
}
function IconStairs() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M4 20h4v-4h4v-4h4V8h4" />
      <path d="M4 20v-4M8 16v-4M12 12V8M16 8V4" />
    </svg>
  );
}
function IconChat() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M4 4h16v12H8l-4 4z" />
      <path d="M8 9h8M8 12h5" />
    </svg>
  );
}
function IconTrophy() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M8 4h8v6a4 4 0 0 1-8 0V4z" />
      <path d="M8 5H5a3 3 0 0 0 3 4M16 5h3a3 3 0 0 1-3 4" />
      <path d="M12 14v3M9 21h6M10 17h4v4h-4z" />
    </svg>
  );
}
function IconCode() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M9 7L4 12l5 5M15 7l5 5-5 5" />
    </svg>
  );
}
function IconRank() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M6 20l6-5 6 5" />
      <path d="M6 14l6-5 6 5" />
      <path d="M6 8l6-5 6 5" />
    </svg>
  );
}
function IconTimer() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l3 2M10 2h4" />
    </svg>
  );
}

// Converts a CSS color (hex literal or var(--color-x)) into a translucent
// color-mix() string for tints/glows.
function hexToRgba(color: string, alpha: number): string {
  return `color-mix(in srgb, ${color} ${alpha * 100}%, transparent)`;
}

type WatermarkPos = "top-right" | "bottom-right" | "bottom-left" | "top-left";

type Feature = {
  title: string;
  description: string;
  Icon: () => JSX.Element;
  span: string;
  accent: string;
  highlight?: boolean;
  wm: { pos: WatermarkPos; rotate: number; scale: number };
};

const FEATURES: Feature[] = [
  {
    title: "Six universes to choose from",
    description: "Every path is a different anime world with its own floors and vibe — pick the one that feels like you, or run them all. Same destination either way: developer.",
    Icon: IconCompass,
    span: "lg:col-span-3",
    accent: "var(--color-primary)",
    wm: { pos: "bottom-right", rotate: -8, scale: 4.5 },
  },
  {
    title: "Learn it, then prove it",
    description: "Floors mix bite-sized theory lessons with checkpoints — quick multiple-choice checks that show what you got right, explain what you missed, and pay out XP on your first attempt.",
    Icon: IconCode,
    span: "lg:col-span-3",
    accent: "#1FAE6B",
    wm: { pos: "top-right", rotate: 12, scale: 4 },
  },
  {
    title: "AI tutor that knows your lesson",
    description: "Stuck on a concept? Your tutor knows which lesson you're on and explains it in plain language — keep asking follow-ups until it clicks.",
    Icon: IconChat,
    span: "lg:col-span-2",
    accent: "#FF7A1A",
    wm: { pos: "bottom-left", rotate: -15, scale: 4 },
  },
  {
    title: "XP and ranks",
    description: "Every lesson and checkpoint pays XP, and XP moves you up the ranks — from Crasher to Glitcher, Debugger, Builder, and finally Architect.",
    Icon: IconRank,
    span: "lg:col-span-2",
    accent: "#E63946",
    highlight: true,
    wm: { pos: "bottom-right", rotate: 20, scale: 5 },
  },
  {
    title: "Leaderboard",
    description: "Ranked by total XP — earned from lessons and checkpoints. Climb it, or just watch your friends fall behind.",
    Icon: IconTrophy,
    span: "lg:col-span-2",
    accent: "#E8B92F",
    highlight: true,
    wm: { pos: "top-right", rotate: -10, scale: 4.5 },
  },
  {
    title: "Floors, not chapters",
    description: "Each path is broken into floors, and each floor into bite-sized lessons you actually finish in one sitting — climb one floor at a time.",
    Icon: IconStairs,
    span: "lg:col-span-3",
    accent: "var(--color-primary)",
    wm: { pos: "bottom-left", rotate: 10, scale: 4 },
  },
  {
    title: "Built-in Pomodoro timer",
    description: "A focus timer lives right alongside your lessons — 25-minute locked-in sprints that build a daily streak, so you're learning in focused bursts instead of burning out.",
    Icon: IconTimer,
    span: "lg:col-span-3",
    accent: "#1FAE6B",
    wm: { pos: "bottom-right", rotate: -5, scale: 4.2 },
  },
];

const WM_POSITION: Record<WatermarkPos, string> = {
  "top-right": "-top-6 -right-6",
  "bottom-right": "-bottom-6 -right-6",
  "bottom-left": "-bottom-6 -left-6",
  "top-left": "-top-6 -left-6",
};

export default function HowItWorks() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  useGSAP(() => {
    gsap.from(".how-it-works-header > *", {
      opacity: 0,
      y: 20,
      duration: 0.6,
      stagger: 0.1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 75%",
      },
    });

    
  }, { scope: sectionRef });

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative px-6 py-24 max-w-5xl mx-auto w-full"
    >
      <div className="how-it-works-header mb-12">
        <h2 className="text-5xl font-black text-white mb-3">This is Cood</h2>
        <p className="text-lg text-text-muted">
          Six worlds, lessons and checkpoints, an AI tutor, XP and ranks, a leaderboard, and a timer to keep you locked in.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-6 gap-4">
        {FEATURES.map((feature, i) => {
          const isOpen = openIndex === i;
          return (
            <div
              key={feature.title}
              className={`feature-card group relative overflow-hidden rounded-xl p-6 cursor-pointer transition-all duration-300 ${feature.span}`}
              style={{
                background: feature.highlight ? hexToRgba(feature.accent, 0.09) : "#141414",
                border: `1px solid ${feature.highlight ? hexToRgba(feature.accent, 0.35) : "var(--color-border)"}`,
                boxShadow: feature.highlight ? `0 12px 40px ${hexToRgba(feature.accent, 0.18)}` : "none",
              }}
              tabIndex={0}
              onClick={() => setOpenIndex(isOpen ? null : i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setOpenIndex(isOpen ? null : i);
                }
              }}
            >
              {/* Faint oversized icon watermark — varied position/rotation per card */}
              <div
                className={`absolute pointer-events-none select-none ${WM_POSITION[feature.wm.pos]}`}
                style={{
                  color: feature.accent,
                  opacity: feature.highlight ? 0.12 : 0.06,
                  transform: `scale(${feature.wm.scale}) rotate(${feature.wm.rotate}deg)`,
                }}
              >
                <feature.Icon />
              </div>

              <div className="relative flex items-start justify-between mb-5">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center"
                  style={{ background: hexToRgba(feature.accent, feature.highlight ? 0.18 : 0.1), color: feature.accent }}
                >
                  <feature.Icon />
                </div>

                {/* Chevron hint — rotates on hover/open to signal there's more */}
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#525252"
                  strokeWidth="2"
                  className={`transition-transform duration-300 ${isOpen ? "rotate-180" : "group-hover:rotate-180"}`}
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </div>

              <h3 className="relative text-lg font-bold text-white mb-1">{feature.title}</h3>

              <p
                className={`relative text-sm text-[#A3A3A3] leading-relaxed overflow-hidden transition-all duration-300 ${
                  isOpen
                    ? "max-h-40 opacity-100 mt-2"
                    : "max-h-0 opacity-0 mt-0 group-hover:max-h-40 group-hover:opacity-100 group-hover:mt-2"
                }`}
              >
                {feature.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}