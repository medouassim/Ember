import type { CSSProperties } from "react";
import { dimColor } from "@/lib/academyLanding";
import type { BackgroundProps, BackgroundThumbnailProps } from "./types";
import styles from "../drift.module.css";

type Tone = "primary" | "secondary" | "muted" | "dim";

type Fragment = {
  content: string;
  top: string;
  left?: string;
  right?: string;
  tone: Tone;
  size: string;
  duration: number;
  delay: number;
  driftY: number;
};

// The "Code" preset: real code fragments scattered around the edges, clear of
// the centred headline (what the hero drew for every academy before Session G).
// {academy} becomes the slug as a JS identifier, {primary} the primary colour.
const FRAGMENTS: Fragment[] = [
  { content: "{ }", top: "30%", left: "16%", tone: "primary", size: "13px", duration: 5, delay: 0.4, driftY: 8 },
  { content: "=>", top: "78%", left: "18%", tone: "muted", size: "13px", duration: 6, delay: 1.1, driftY: 8 },
  { content: "01001", top: "10%", right: "18%", tone: "muted", size: "12px", duration: 7, delay: 0.2, driftY: 8 },
  { content: "$_", top: "82%", right: "16%", tone: "secondary", size: "13px", duration: 5.5, delay: 0.9, driftY: 8 },
  { content: "&&", top: "50%", left: "10%", tone: "dim", size: "12px", duration: 6, delay: 1.6, driftY: 8 },
  { content: "//", top: "52%", right: "13%", tone: "dim", size: "13px", duration: 5, delay: 1.2, driftY: 8 },
  { content: "const {academy} = () =>", top: "6%", left: "28%", tone: "primary", size: "14px", duration: 6.5, delay: 0.5, driftY: 8 },
  { content: "npm run dev", top: "90%", left: "30%", tone: "dim", size: "13px", duration: 5.5, delay: 1.3, driftY: 8 },
  { content: "</>", top: "18%", left: "20%", tone: "muted", size: "16px", duration: 6, delay: 0.7, driftY: 10 },
  { content: "git commit -m", top: "8%", right: "28%", tone: "secondary", size: "13px", duration: 6, delay: 1.5, driftY: 8 },
  { content: "return (", top: "72%", left: "14%", tone: "primary", size: "13px", duration: 5, delay: 1.8, driftY: 8 },
  { content: "async function", top: "86%", right: "26%", tone: "dim", size: "13px", duration: 6.5, delay: 0.3, driftY: 8 },
  { content: "===", top: "34%", right: "22%", tone: "muted", size: "14px", duration: 5, delay: 1, driftY: 8 },
  { content: "[0, 1, 1, 2]", top: "58%", right: "18%", tone: "primary", size: "12px", duration: 6, delay: 0.6, driftY: 8 },
  { content: "class Path", top: "44%", left: "18%", tone: "dim", size: "13px", duration: 5.5, delay: 1.4, driftY: 8 },
  { content: "export default", top: "64%", right: "24%", tone: "muted", size: "12px", duration: 6, delay: 0.9, driftY: 8 },
  { content: "{primary}", top: "24%", left: "22%", tone: "secondary", size: "12px", duration: 6.5, delay: 1.6, driftY: 8 },
  { content: "!== null", top: "76%", right: "10%", tone: "dim", size: "13px", duration: 5, delay: 0.4, driftY: 8 },
];

// "tech-pixou" → "techPixou"; a leading digit gets an underscore.
export function slugToIdentifier(slug: string): string {
  const camel = slug.replace(/[^a-zA-Z0-9]+(.)?/g, (_, c: string | undefined) => (c ? c.toUpperCase() : ""));
  return /^[0-9]/.test(camel) ? `_${camel}` : camel;
}

function toneColors(theme: BackgroundProps["theme"]): Record<Tone, string> {
  return {
    primary: theme.primaryColor,
    secondary: theme.secondaryColor,
    muted: theme.textMutedColor,
    dim: dimColor(theme),
  };
}

export default function CodeBackground({ theme, academy }: BackgroundProps) {
  const identifier = slugToIdentifier(academy.slug) || "academy";
  const primaryHex = `0x${theme.primaryColor.slice(1).toUpperCase()}`;
  const colors = toneColors(theme);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {FRAGMENTS.map((item, i) => (
        <div
          key={i}
          className={`absolute ${styles.drift}`}
          style={
            {
              top: item.top,
              left: item.left,
              right: item.right,
              color: colors[item.tone],
              opacity: 0.35,
              "--drift-y": `${item.driftY}px`,
              "--drift-duration": `${item.duration}s`,
              "--drift-delay": `${item.delay}s`,
            } as CSSProperties
          }
        >
          <span className="font-mono" style={{ fontSize: item.size }}>
            {item.content.replace("{academy}", identifier).replace("{primary}", primaryHex)}
          </span>
        </div>
      ))}
    </div>
  );
}

export function CodeThumbnail({ theme }: BackgroundThumbnailProps) {
  const colors = toneColors(theme);
  const bits: [string, Tone, string, string][] = [
    ["{ }", "primary", "18%", "12%"],
    ["=>", "muted", "62%", "16%"],
    ["</>", "secondary", "30%", "64%"],
    ["$_", "dim", "70%", "70%"],
    ["01", "primary", "10%", "78%"],
  ];
  return (
    <div className="absolute inset-0 font-mono text-[10px]" style={{ background: theme.backgroundColor }}>
      {bits.map(([text, tone, top, left]) => (
        <span key={text} className="absolute" style={{ top, left, color: colors[tone], opacity: 0.8 }}>
          {text}
        </span>
      ))}
    </div>
  );
}
