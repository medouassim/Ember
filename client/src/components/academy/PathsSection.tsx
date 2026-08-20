"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { IconWand, IconBolt, IconWing, IconFist, IconEye, IconRocket } from "./UniverseIcons";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Path = {
  slug: string;
  badge: string;
  universe: string;
  title: string;
  tags: string[];
  totalFloors: number;
  completedFloors: number;
  locked: boolean;
  bg: string;
  border: string;
  text: string;
  textMuted: string;
  Icon: (props: { size?: string }) => JSX.Element;
};

// Colors pulled from each show's own palette. Slugs match the real
// path identifiers used across the app.
const PATHS: Path[] = [
  {
    slug: "intro-computers",
    badge: "Intro to computers",
    universe: "Harry Potter universe",
    title: "The muggle world",
    tags: ["Hardware", "Files", "Terminal", "The internet"],
    totalFloors: 3,
    completedFloors: 0,
    locked: false,
    bg: "#E8B92F",
    border: "#1A1400",
    text: "#1A1400",
    textMuted: "#4A3D00",
    Icon: IconWand,
  },
  {
    slug: "frontend",
    badge: "Frontend dev",
    universe: "Naruto universe",
    title: "The hidden leaf of the web",
    tags: ["HTML", "CSS", "JavaScript", "React"],
    totalFloors: 7,
    completedFloors: 0,
    locked: false,
    bg: "#FF7A1A",
    border: "#2E0F00",
    text: "#2E0F00",
    textMuted: "#3D1400",
    Icon: IconBolt,
  },
  {
    slug: "backend",
    badge: "Backend dev",
    universe: "Attack on Titan universe",
    title: "Beyond the walls",
    tags: ["Node.js", "APIs", "SQL", "Auth"],
    totalFloors: 6,
    completedFloors: 0,
    locked: true,
    bg: "#7A8B3C",
    border: "#131A08",
    text: "#131A08",
    textMuted: "#1F2A0F",
    Icon: IconWing,
  },
  {
    slug: "fullstack",
    badge: "Full stack",
    universe: "One Punch Man universe",
    title: "One dev, every layer",
    tags: ["Frontend", "Backend", "Deploy", "Testing"],
    totalFloors: 8,
    completedFloors: 0,
    locked: true,
    bg: "#E63946",
    border: "#2E0508",
    text: "#2E0508",
    textMuted: "#440A0F",
    Icon: IconFist,
  },
  {
    slug: "cs-fundamentals",
    badge: "CS fundamentals",
    universe: "Death Note universe",
    title: "The rules of the notebook",
    tags: ["Algorithms", "Data structures", "Big O", "Logic"],
    totalFloors: 4,
    completedFloors: 0,
    locked: true,
    bg: "#EDE8DC",
    border: "#1C1710",
    text: "#1C1710",
    textMuted: "#3A2F22",
    Icon: IconEye,
  },
  {
    slug: "nextjs",
    badge: "Next.js",
    universe: "My Hero Academia universe",
    title: "Go beyond, ship it",
    tags: ["App router", "Server components", "API routes", "Deploy"],
    totalFloors: 4,
    completedFloors: 0,
    locked: true,
    bg: "#1FAE6B",
    border: "#062818",
    text: "#062818",
    textMuted: "#0F4A34",
    Icon: IconRocket,
  },
];

function PathCard({ path, compact }: { path: Path; compact: boolean }) {
  const progressPct = Math.round((path.completedFloors / path.totalFloors) * 100);

  return (
    <div
      className={`path-card relative overflow-hidden rounded-xl h-full flex flex-col transition-transform duration-300 hover:-translate-y-1 ${compact ? "p-3" : "p-5"}`}
      style={{
        background: path.bg,
        border: `2px solid ${path.border}`,
        opacity: path.locked ? 0.88 : 1,
      }}
    >
      {/* Faint watermark glyph — quiet texture, doesn't compete with content */}
      <div
        className="absolute pointer-events-none"
        style={{ color: path.text, opacity: 0.1, bottom: compact ? "-10px" : "-16px", right: compact ? "-10px" : "-16px" }}
      >
        <path.Icon size={compact ? "64" : "104"} />
      </div>

      <div className={`relative flex items-center justify-between ${compact ? "mb-2" : "mb-4"}`}>
        <span
          className={`font-medium rounded-full ${compact ? "text-[10px] px-2 py-0.5" : "text-xs px-3 py-1"}`}
          style={{ background: path.border, color: path.bg }}
        >
          {path.badge}
        </span>
        {!compact && (
          <span className="text-[11px] font-medium" style={{ color: path.textMuted }}>
            {path.universe}
          </span>
        )}
      </div>

      <p
        className={`relative font-bold ${compact ? "text-base mb-1.5 leading-tight" : "text-2xl mb-3"}`}
        style={{ color: path.text }}
      >
        {path.title}
      </p>

      {!compact && (
        <div className="relative flex gap-1.5 flex-wrap mb-4">
          {path.tags.map((tag) => (
            <span
              key={tag}
              className="text-[11px] px-2 py-1 rounded-md font-mono"
              style={{ background: `${path.border}1F`, color: path.text }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="mt-auto">
        <div
          className={`relative rounded-full ${compact ? "h-0.5 mb-1.5" : "h-1 mb-2"}`}
          style={{ background: `${path.border}26` }}
        >
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%`, background: path.border }}
          />
        </div>

        <div className="relative flex items-center justify-between">
          <span
            className={`flex items-center gap-1 ${compact ? "text-[10px]" : "text-xs"}`}
            style={{ color: path.textMuted }}
          >
            {path.locked && (
              <svg width={compact ? "9" : "12"} height={compact ? "9" : "12"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
            )}
            {compact ? `${path.completedFloors}/${path.totalFloors}` : `${path.completedFloors} of ${path.totalFloors} floors`}
          </span>
          <Link
            href={path.locked ? "#" : `/paths/${path.slug}`}
            className={`font-semibold flex items-center gap-1 hover:gap-2 transition-all ${compact ? "text-[11px]" : "text-sm"}`}
            style={{ color: path.text }}
          >
            {compact ? "" : "Explore path"}
            <svg width={compact ? "11" : "14"} height={compact ? "11" : "14"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PathsSection({
  animate = true,
  compact = false,
}: {
  animate?: boolean;
  compact?: boolean;
}) {
  const sectionRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!animate) return;

    gsap.from(".paths-header > *", {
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

    gsap.from(".path-card", {
      opacity: 0,
      y: 40,
      duration: 0.5,
      stagger: 0.1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 70%",
      },
    });
  }, { scope: sectionRef, dependencies: [animate] });

  return (
    <section
      id="paths"
      ref={sectionRef}
      className={`relative px-6 ${compact ? "py-0" : "py-24"} max-w-5xl mx-auto w-full`}
    >
      <div className={`paths-header ${compact ? "mb-4" : "mb-12"}`}>
        <h2 className={`font-black text-white ${compact ? "text-2xl mb-1" : "text-5xl mb-3"}`}>
          Choose your universe
        </h2>
        {!compact && (
          <p className="text-lg text-[#737373]">
            Each path is a different world. Same destination: developer.
          </p>
        )}
      </div>

      <div className={`grid grid-cols-2 lg:grid-cols-3 ${compact ? "gap-3" : "gap-4"}`}>
        {PATHS.map((path) => (
          <PathCard key={path.slug} path={path} compact={compact} />
        ))}
      </div>
    </section>
  );
}