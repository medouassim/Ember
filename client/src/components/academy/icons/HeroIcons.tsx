import type { CSSProperties } from "react";
import type { AcademyTheme } from "@/types/Academy";
import { dimColor } from "@/lib/academyLanding";
import { HERO_ICON_COMPONENTS } from "./iconComponents";
import { MAX_HERO_ICONS, isHeroIconName } from "./iconAllowlist";
import styles from "../drift.module.css";

type Slot = {
  top: string;
  left?: string;
  right?: string;
  tone: "primary" | "secondary" | "dim";
  duration: number;
  delay: number;
  driftY: number;
  driftRotate: number;
};

// Eight fixed places around the edges, clear of the centred headline. The
// first six are where the hero's glyphs always were.
const SLOTS: Slot[] = [
  { top: "14%", left: "8%", tone: "primary", duration: 6, delay: 0, driftY: 14, driftRotate: 6 },
  { top: "62%", left: "6%", tone: "secondary", duration: 5, delay: 0.6, driftY: 10, driftRotate: -5 },
  { top: "22%", right: "10%", tone: "primary", duration: 7, delay: 0.3, driftY: 12, driftRotate: 4 },
  { top: "68%", right: "8%", tone: "secondary", duration: 5.5, delay: 1, driftY: 14, driftRotate: -6 },
  { top: "40%", left: "4%", tone: "dim", duration: 6.5, delay: 1.4, driftY: 10, driftRotate: 5 },
  { top: "38%", right: "5%", tone: "dim", duration: 6, delay: 0.8, driftY: 12, driftRotate: -4 },
  { top: "86%", right: "5%", tone: "primary", duration: 6.5, delay: 0.5, driftY: 10, driftRotate: 4 },
  { top: "12%", left: "38%", tone: "secondary", duration: 5.5, delay: 1.2, driftY: 12, driftRotate: -5 },
];

/** Stored names, cleaned: allowlisted only, no repeats, at most eight. */
export function resolveHeroIconNames(names: unknown): string[] {
  if (!Array.isArray(names)) return [];
  return [...new Set(names.filter(isHeroIconName))].slice(0, MAX_HERO_ICONS);
}

/**
 * The owner's hero icons, floating in the academy's colours. Decorative only:
 * aria-hidden, absolutely positioned (no layout), still under reduced motion.
 * A server component on the landing page, so only the chosen icons' SVG is sent.
 */
export default function HeroIcons({ names, theme }: { names: unknown; theme: AcademyTheme }) {
  const icons = resolveHeroIconNames(names);
  if (icons.length === 0) return null;

  const tones = { primary: theme.primaryColor, secondary: theme.secondaryColor, dim: dimColor(theme) };

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {icons.map((name, i) => {
        const slot = SLOTS[i];
        const Icon = HERO_ICON_COMPONENTS[name];
        return (
          <div
            key={name}
            className={`absolute ${styles.drift}`}
            style={
              {
                top: slot.top,
                left: slot.left,
                right: slot.right,
                color: tones[slot.tone],
                opacity: 0.3,
                "--drift-y": `${slot.driftY}px`,
                "--drift-r": `${slot.driftRotate}deg`,
                "--drift-duration": `${slot.duration}s`,
                "--drift-delay": `${slot.delay}s`,
              } as CSSProperties
            }
          >
            <Icon size={35} strokeWidth={1.6} />
          </div>
        );
      })}
    </div>
  );
}
