"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type FloorStatus = "completed" | "current" | "locked";

type Floor = {
  number: number;
  title: string;
  lessons: number;
  completedLessons: number;
  xp: number;
  earnedXp: number;
  status: FloorStatus;
};

type Theme = {
  primary: string;
  secondary: string;
};

// Default theme (used if no path-specific theme is passed in)
const DEFAULT_THEME: Theme = { primary: "#7C3AED", secondary: "#E14011" };

// Per-universe accent themes, keyed by the same slugs used in
// PathsSection.tsx. Import this wherever a path page needs to render
// FloorMap with the right colors: <FloorMap theme={PATH_THEMES[slug]} ... />
export const PATH_THEMES: Record<string, Theme> = {
  "intro-computers": { primary: "#E8B92F", secondary: "#B8791F" }, // Harry Potter — gold
  "frontend": { primary: "#FF7A1A", secondary: "#E14011" },        // Naruto — orange
  "backend": { primary: "#7A8B3C", secondary: "#4A5322" },         // Attack on Titan — olive
  "fullstack": { primary: "#E63946", secondary: "#8B1E27" },       // One Punch Man — red
  "cs-fundamentals": { primary: "#EDE8DC", secondary: "#B8A87E" }, // Death Note — ivory
  "nextjs": { primary: "#1FAE6B", secondary: "#0C6B40" },          // My Hero Academia — teal
};

// Converts a hex color to an rgba() string so we can get translucent
// tints/glows from a single theme color without needing separate
// pre-computed variants for every universe.
function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const bigint = parseInt(clean, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Example data — Frontend/Naruto path
const EXAMPLE_FLOORS: Floor[] = [
  {
    number: 0,
    title: "The Academy",
    lessons: 5,
    completedLessons: 5,
    xp: 50,
    earnedXp: 50,
    status: "completed",
  },
  {
    number: 1,
    title: "Genin Exam",
    lessons: 5,
    completedLessons: 2,
    xp: 50,
    earnedXp: 20,
    status: "current",
  },
  {
    number: 2,
    title: "First Mission",
    lessons: 6,
    completedLessons: 0,
    xp: 60,
    earnedXp: 0,
    status: "locked",
  },
  {
    number: 3,
    title: "Chunin Exam",
    lessons: 7,
    completedLessons: 0,
    xp: 70,
    earnedXp: 0,
    status: "locked",
  },
  {
    number: 4,
    title: "Jonin Trial",
    lessons: 6,
    completedLessons: 0,
    xp: 80,
    earnedXp: 0,
    status: "locked",
  },
];

function FloorNode({ floor, isLast, theme }: { floor: Floor; isLast: boolean; theme: Theme }) {
  const isCompleted = floor.status === "completed";
  const isCurrent = floor.status === "current";
  const isLocked = floor.status === "locked";
  const progressPct = Math.round((floor.completedLessons / floor.lessons) * 100);

  return (
    <div className={`floor-node flex gap-6 ${isLast ? "" : "pb-2"}`}>

      {/* Left — node + line */}
      <div className="flex flex-col items-center shrink-0">

        {/* Node */}
        <div className="relative shrink-0">
          {/* Pulse ring for current */}
          {isCurrent && (
            <div
              className="absolute inset-0 rounded-full animate-ping opacity-40"
              style={{ background: theme.primary, transform: "scale(1.8)" }}
            />
          )}
e
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center relative z-10 border-2"
            style={{
              background: isCompleted
                ? theme.primary
                : isCurrent
                ? `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`
                : "#1A1A1A",
              borderColor: isLocked ? "#2E2E2E" : theme.primary,
              boxShadow: isCurrent
                ? `0 0 20px ${hexToRgba(theme.primary, 0.5)}`
                : isCompleted
                ? `0 0 10px ${hexToRgba(theme.primary, 0.3)}`
                : "none",
            }}
          >
            {isCompleted && (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            )}
            {isCurrent && (
              <div className="w-3 h-3 rounded-full bg-white" />
            )}
            {isLocked && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#525252" strokeWidth="2">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
            )}
          </div>
        </div>

        {/* Connecting line — only colored up through completed floors,
            so the line visually stops where real progress stops */}
        {!isLast && (
          <div
            className="w-px flex-1 mt-2"
            style={{
              minHeight: "60px",
              background: isCompleted
                ? `linear-gradient(to bottom, ${theme.primary}, ${theme.secondary})`
                : "#2E2E2E",
            }}
          />
        )}
      </div>

      {/* Right — floor card */}
      <div
        className={`flex-1 mb-8 rounded-xl p-5 border transition-all duration-300 ${
          isLocked ? "opacity-50" : ""
        }`}
        style={{
          background: isCurrent ? hexToRgba(theme.primary, 0.08) : "#1A1A1A",
          borderColor: isCurrent ? theme.primary : "#2E2E2E",
          boxShadow: isCurrent ? `0 0 30px ${hexToRgba(theme.primary, 0.1)}` : "none",
        }}
      >
        {/* Floor number + title */}
        <div className="flex items-center gap-3 mb-3">
          <span
            className="text-xs font-mono px-2 py-1 rounded-md"
            style={{
              background: isLocked ? "#2E2E2E" : hexToRgba(theme.primary, 0.2),
              color: isLocked ? "#525252" : theme.primary,
            }}
          >
            FLOOR {floor.number}
          </span>
          {isCurrent && (
            <span className="text-xs text-green-500 font-medium">
              ● Current
            </span>
          )}
          {isCompleted && (
            <span className="text-xs text-[#525252]">Completed</span>
          )}
        </div>

        <h3
          className="text-lg font-bold mb-3"
          style={{ color: isLocked ? "#525252" : "#F5F5F5" }}
        >
          {floor.title}
        </h3>

        {/* Progress — only for unlocked */}
        {!isLocked && (
          <>
            <div
              className="h-1.5 rounded-full mb-2"
              style={{ background: "#2E2E2E" }}
            >
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${progressPct}%`,
                  background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`,
                }}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#737373]">
                {floor.completedLessons}/{floor.lessons} lessons ·{" "}
                <span style={{ color: theme.primary }}>
                  {floor.earnedXp} XP
                </span>
              </span>

              {isCurrent && (
                <button
                  className="text-sm font-semibold px-4 py-1.5 rounded-lg text-white transition-all hover:opacity-90 hover:scale-105"
                  style={{
                    background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                  }}
                >
                  Continue →
                </button>
              )}
              {isCompleted && (
                <button className="text-sm text-[#737373] border border-[#2E2E2E] px-4 py-1.5 rounded-lg hover:text-white hover:border-[#525252] transition-all">
                  Review →
                </button>
              )}
            </div>
          </>
        )}

        {/* Locked state */}
        {isLocked && (
          <p className="text-xs text-[#525252]">
            Complete the previous floor to unlock
          </p>
        )}
      </div>
    </div>
  );
}

type FloorMapProps = {
  floors?: Floor[];
  title?: string;
  subtitle?: string;
  theme?: Theme;
};

export default function FloorMap({
  floors = EXAMPLE_FLOORS,
  title = "One floor. Then the next.",
  subtitle = "You don't need to see the whole staircase to take the first step.",
  theme = DEFAULT_THEME,
}: FloorMapProps) {
  const sectionRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.from(".floor-map-header > *", {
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

    gsap.from(".floor-node", {
      opacity: 0,
      x: -20,
      duration: 0.5,
      stagger: 0.15,
      ease: "power2.out",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 70%",
      },
    });
  }, { scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      className="relative px-6 py-24 max-w-2xl mx-auto"
    >
      {/* Header */}
      <div className="floor-map-header mb-16 text-center">
        <h2 className="text-5xl font-black text-white mb-4">{title}</h2>
        <p className="text-lg text-[#737373]">{subtitle}</p>
      </div>

      {/* Floor nodes */}
      <div>
        {floors.map((floor, i) => (
          <FloorNode
            key={floor.number}
            floor={floor}
            isLast={i === floors.length - 1}
            theme={theme}
          />
        ))}
      </div>
    </section>
  );
}