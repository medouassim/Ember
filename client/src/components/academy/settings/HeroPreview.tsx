"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { AcademyHeroBackground, AcademyLocation, AcademyTagline, AcademyTheme } from "@/types/Academy";
import { ensureContrast, formatLocation, themeVariables } from "@/lib/academyLanding";
import HeroBackground from "../backgrounds/HeroBackground";
import { findReadyPreset } from "../backgrounds/registry";
import HeroIcons from "../icons/HeroIcons";

// The hero is drawn at a desktop size and scaled down to fit, so the
// miniature shows the real proportions of the background and icons.
const STAGE_WIDTH = 1280;
const STAGE_HEIGHT = 800;

/** A scaled miniature of the academy's landing hero, with unsaved changes. */
export default function HeroPreview({
  name,
  slug,
  theme,
  tagline,
  location,
  background,
  icons,
}: {
  name: string;
  slug: string;
  theme: AcademyTheme;
  tagline: AcademyTagline;
  location: Partial<AcademyLocation>;
  background: Partial<AcademyHeroBackground>;
  icons: string[];
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.22);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / STAGE_WIDTH));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const hasTagline = Boolean(tagline.prefix.trim() || tagline.highlight.trim() || tagline.suffix.trim());
  const title = hasTagline ? tagline : { prefix: "Welcome to", highlight: name, suffix: "" };
  const line = formatLocation(location);
  const preset = background.kind === "preset" ? findReadyPreset(background.presetId) : undefined;
  const terminal = preset?.statsCard === "terminal";

  return (
    <div ref={boxRef} className="relative w-full overflow-hidden rounded-xl" style={{ height: STAGE_HEIGHT * scale }}>
      <div
        aria-hidden="true"
        className="absolute left-0 top-0 origin-top-left overflow-hidden"
        style={{
          ...(themeVariables(theme) as CSSProperties),
          width: STAGE_WIDTH,
          height: STAGE_HEIGHT,
          transform: `scale(${scale})`,
          background: theme.backgroundColor,
        }}
      >
        <HeroBackground background={background} theme={theme} academy={{ name, slug }} />
        <HeroIcons names={icons} theme={theme} />
        <div
          className="absolute left-1/2 top-1/2 h-150 w-150 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-10"
          style={{ background: `radial-gradient(circle, ${theme.primaryColor}, transparent 70%)`, filter: "blur(80px)" }}
        />
        <div className="absolute inset-0 grid place-items-center text-center px-6">
          <div>
            <p className="text-8xl font-black leading-none tracking-tight">
              {title.prefix.trim() && <span className="block" style={{ color: theme.textColor }}>{title.prefix}</span>}
              <span
                className="block italic"
                style={{
                  // Same title colours and halo as the landing hero.
                  background: `linear-gradient(135deg, ${ensureContrast(theme.primaryColor, theme.backgroundColor, 3.5)}, ${ensureContrast(theme.secondaryColor, theme.backgroundColor, 3.5)})`,
                  filter: `drop-shadow(0 0 2px ${theme.backgroundColor}) drop-shadow(0 0 6px ${theme.backgroundColor}) drop-shadow(0 0 16px ${theme.backgroundColor})`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {title.highlight}
              </span>
              {title.suffix.trim() && <span className="block" style={{ color: theme.textColor }}>{title.suffix}</span>}
            </p>
            {line && (
              <p className="mt-24 text-xs font-mono" style={{ color: theme.textMutedColor, fontSize: 14 }}>
                {line}
              </p>
            )}
          </div>
        </div>
        <div
          className={`absolute bottom-8 left-8 w-64 rounded-xl border p-4 text-xs ${terminal ? "font-mono" : ""}`}
          style={{ borderColor: theme.borderColor, background: "rgb(17 17 17 / 0.9)", color: theme.textMutedColor }}
        >
          {terminal && (
            <div className="flex items-center gap-1.5 mb-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E14011]/70" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#F5C518]/70" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]/70" />
              <span className="ml-2 text-[#525252]">student@{slug}</span>
            </div>
          )}
          {["Rank", "XP", "Floor", "Path"].map((label) => (
            <p key={label} className="mb-1">
              {terminal ? `${label.toUpperCase()}:` : `${label}:`} <span style={{ color: theme.textColor }}>…</span>
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
