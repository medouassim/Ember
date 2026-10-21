import { useId } from "react";

// Flat anvil from hero-reference.html: the same silhouette forge-3d-reference.html
// extrudes, so the 3D scene can replace it in place. It fills 380 of the
// stage's 760 units, and the glow and sparks are placed in % of that box so
// everything scales together on narrow screens.
const ANVIL_PATH =
  "M66 46 L336 46 L336 80 L276 80 C254 80 244 94 244 112 L244 124 L286 124 L298 158 L86 158 L98 124 L140 124 L140 112 C140 94 130 80 108 80 L76 80 C46 80 22 70 2 57 C24 52 44 46 66 46 Z";

const SPARKS = [
  { left: "10%", duration: "3.5s", delay: "0s" },
  { left: "28%", duration: "4.5s", delay: "1.1s" },
  { left: "46%", duration: "3s", delay: "2.2s" },
  { left: "55%", duration: "5s", delay: "0.5s" },
  { left: "70%", duration: "4s", delay: "2.9s" },
  { left: "88%", duration: "5.5s", delay: "1.7s" },
];

export default function AnvilStatic() {
  const id = useId();
  const ironId = `${id}-iron`;
  const hotId = `${id}-hot`;
  const rimId = `${id}-rim`;

  return (
    <div className="relative aspect-[380/160] w-1/2">
      {/* Hot-metal glow: 440×110 centred on the bar in the 380×160 drawing */}
      <div
        className="forge-flicker absolute left-[-7.89%] top-[-11.25%] h-[68.75%] w-[115.79%] blur-[12px]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(255,230,180,0.9), rgba(255,140,50,0.6) 28%, rgba(142,42,18,0.25) 55%, rgba(11,8,6,0) 72%)",
        }}
      />

      <svg viewBox="0 0 380 160" fill="none" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <linearGradient id={ironId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3A2A20" />
            <stop offset="0.35" stopColor="#1E1510" />
            <stop offset="1" stopColor="#0F0A07" />
          </linearGradient>
          <linearGradient id={hotId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8E2A12" />
            <stop offset="0.25" stopColor="#FF8A3D" />
            <stop offset="0.5" stopColor="#FFF1D6" />
            <stop offset="0.75" stopColor="#FF8A3D" />
            <stop offset="1" stopColor="#8E2A12" />
          </linearGradient>
          <linearGradient id={rimId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FF8A3D" stopOpacity="0.2" />
            <stop offset="0.5" stopColor="#FFB35C" stopOpacity="1" />
            <stop offset="1" stopColor="#FF8A3D" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <path d={ANVIL_PATH} fill={`url(#${ironId})`} stroke="#5A3018" strokeWidth="1.2" />
        <path d="M66 46 L336 46" stroke={`url(#${rimId})`} strokeWidth="2" />
        <path d="M98 124 L286 124" stroke="#3A2418" strokeWidth="1" />
        <rect x="112" y="30" width="160" height="14" rx="3" fill={`url(#${hotId})`} />
        <rect x="112" y="30" width="160" height="14" rx="3" fill="none" stroke="#FFE2B0" strokeOpacity="0.5" strokeWidth="1" />
      </svg>

      {/* Sparks rise from the bar's top edge (y 32 of 160) */}
      <div className="absolute left-[18.42%] top-[20%] h-0 w-[63.16%]">
        {SPARKS.map((s) => (
          <span
            key={s.left}
            className="forge-spark"
            style={{ left: s.left, animationDuration: s.duration, animationDelay: s.delay }}
          />
        ))}
      </div>
    </div>
  );
}
