"use client";

import { Code2, FlaskConical, Music, Palette, Compass, BookOpen, Globe } from "lucide-react";
import { useMemo, useSyncExternalStore } from "react";

const ICON_TYPES = [
  { Icon: Code2, color: "#5B8DEF" },
  { Icon: FlaskConical, color: "#4ADE80" },
  { Icon: Music, color: "#F472B6" },
  { Icon: Palette, color: "#C084FC" },
  { Icon: Compass, color: "#F5C518" },
  { Icon: BookOpen, color: "#F97316" },
  { Icon: Globe, color: "#2DD4BF" },
];

// Better distributed pseudo-random using different multipliers per property
function seededRandom(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

type IconItem = {
  Icon: (typeof ICON_TYPES)[number]["Icon"];
  color: string;
  top: string;
  left: string;
  size: number;
  opacity: number;
  rotate: number;
};

function generateIcons(count: number): IconItem[] {
  return Array.from({ length: count }, (_, i) => {
    // Use index directly to cycle through types evenly, then shuffle with randomness
    const typeIndex = Math.floor(seededRandom(i * 91.7 + 13) * ICON_TYPES.length) % ICON_TYPES.length;
    const { Icon, color } = ICON_TYPES[typeIndex];
    return {
      Icon,
      color,
      top: `${(seededRandom(i * 17.3 + 1) * 95).toFixed(4)}%`,
      left: `${(seededRandom(i * 23.9 + 5) * 95).toFixed(4)}%`,
      size: Math.round(32 + seededRandom(i * 31.1 + 9) * 40), // 32-72px — much bigger
      opacity: Number((0.12 + seededRandom(i * 41.7 + 3) * 0.1).toFixed(5)), // 0.12-0.22 — more visible
      rotate: Number((seededRandom(i * 51.2 + 7) * 40 - 20).toFixed(3)),
    };
  });
}

const emptySubscribe = () => () => {};

// True only after hydration, matching React's sanctioned pattern for content
// that must render differently on the server vs. the client.
function useIsClient() {
  return useSyncExternalStore(emptySubscribe, () => true, () => false);
}

export default function BackgroundIcons({ count = 30 }: { count?: number }) {
  const isClient = useIsClient();
  // Server always renders no icons; the client fills them in post-hydration
  // so the random positions never have to match between server and client.
  const icons = useMemo(() => (isClient ? generateIcons(count) : []), [isClient, count]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {icons.map((item, i) => {
        const { Icon, color, top, left, size, opacity, rotate } = item;
        return (
          <div
            key={i}
            className="absolute"
            style={{
              top,
              left,
              transform: `rotate(${rotate}deg)`,
              opacity,
            }}
          >
            <Icon size={size} color={color} strokeWidth={1.5} />
          </div>
        );
      })}
    </div>
  );
}