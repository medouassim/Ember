import { useId } from "react";
import { FORGE_ANVIL_LEFT, FORGE_ANVIL_SPAN, FORGE_ANVIL_TOP, FORGE_FINAL_HEAT } from "./forgeGeometry";

// Flat anvil and hot bar from hero-reference.html: the same silhouette
// forge-3d-reference.html extrudes, so the 3D scene can replace it in place.
// Placed in % of the ForgeStage (see forgeGeometry.ts).
//
// The bar, its glow and the sparks follow --forge-heat (0 = heat-0 … 4 = heat-4),
// which ForgeStory writes on the section. Unset, the anvil shows the final state.
const ANVIL_PATH =
  "M66 46 L336 46 L336 80 L276 80 C254 80 244 94 244 112 L244 124 L286 124 L298 158 L86 158 L98 124 L140 124 L140 112 C140 94 130 80 108 80 L76 80 C46 80 22 70 2 57 C24 52 44 46 66 46 Z";

const HEAT = `var(--forge-heat, ${FORGE_FINAL_HEAT})`;

// Opacity that rises from 0 to `max` as the heat climbs from `start` over `span`.
const fromHeat = (start: number, span = 1, max = 1) =>
  `clamp(0, calc((${HEAT} - ${start}) / ${span}), ${max})`;

// Bar layers over a cold heat-0 base: each one glows in at its heat step, so the
// colour runs heat-0 → heat-1 → heat-2 → heat-3 → white-hot as the heat climbs.
const BAR_LAYERS = [
  { stops: ["var(--forge-heat-0)", "var(--forge-heat-1)", "var(--forge-heat-0)"], from: 0 },
  { stops: ["var(--forge-heat-1)", "var(--forge-heat-2)", "var(--forge-heat-1)"], from: 1 },
  { stops: ["var(--forge-heat-1)", "var(--forge-heat-3)", "var(--forge-heat-1)"], from: 2 },
  {
    stops: ["var(--forge-heat-1)", "var(--forge-heat-3)", "#FFF1D6", "var(--forge-heat-3)", "var(--forge-heat-1)"],
    from: 3,
  },
];

// Sparks leave the bar's top edge (SVG x 112–272, so 29–72% of this box).
// They rise 25% of this box's width (container units), so they stay inside the stage.
const SPARKS = [
  { left: "33%", dx: "-10px", duration: "3.5s", delay: "0s" },
  { left: "41%", dx: "-4px", duration: "4.5s", delay: "1.1s" },
  { left: "50%", dx: "6px", duration: "3s", delay: "2.2s" },
  { left: "57%", dx: "3px", duration: "5s", delay: "0.5s" },
  { left: "66%", dx: "12px", duration: "4s", delay: "2.9s" },
];

export default function AnvilStatic() {
  const id = useId();
  const ironId = `${id}-iron`;
  const rimId = `${id}-rim`;

  return (
    <div
      className="absolute [container-type:inline-size]"
      style={{ left: FORGE_ANVIL_LEFT, top: FORGE_ANVIL_TOP, width: FORGE_ANVIL_SPAN, aspectRatio: "380 / 160" }}
    >
      {/* Glow of the bar, centred on it (SVG 192, 37): a deep-red ember glow at
          low heat, then the reference's bright 440×110 ellipse as it gets hot */}
      <div
        className="absolute left-[11.053%] top-[-5%] h-[56.25%] w-[78.947%] blur-[12px]"
        style={{
          opacity: fromHeat(0, 1, 0.6),
          background:
            "radial-gradient(ellipse at center, color-mix(in srgb, var(--forge-heat-2) 55%, transparent), color-mix(in srgb, var(--forge-heat-1) 35%, transparent) 40%, transparent 70%)",
        }}
      />
      <div
        className="absolute left-[-7.368%] top-[-11.25%] h-[68.75%] w-[115.789%] blur-[12px]"
        style={{
          opacity: fromHeat(1.5, 2.5),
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
          <linearGradient id={rimId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FF8A3D" stopOpacity="0.2" />
            <stop offset="0.5" stopColor="#FFB35C" stopOpacity="1" />
            <stop offset="1" stopColor="#FF8A3D" stopOpacity="0.2" />
          </linearGradient>
          {BAR_LAYERS.map((layer, i) => (
            <linearGradient key={i} id={`${id}-bar${i}`} x1="0" y1="0" x2="1" y2="0">
              {layer.stops.map((color, j) => (
                <stop key={j} offset={j / (layer.stops.length - 1)} style={{ stopColor: color }} />
              ))}
            </linearGradient>
          ))}
        </defs>
        <path d={ANVIL_PATH} fill={`url(#${ironId})`} stroke="#5A3018" strokeWidth="1.2" />
        <path
          d="M66 46 L336 46"
          stroke={`url(#${rimId})`}
          strokeWidth="2"
          style={{ opacity: `clamp(0.3, calc(${HEAT} / 3), 1)` }}
        />
        <path d="M98 124 L286 124" stroke="#3A2418" strokeWidth="1" />
        <rect x="112" y="30" width="160" height="14" rx="3" style={{ fill: "var(--forge-heat-0)" }} />
        {BAR_LAYERS.map((layer, i) => (
          <rect
            key={i}
            x="112"
            y="30"
            width="160"
            height="14"
            rx="3"
            fill={`url(#${id}-bar${i})`}
            style={{ opacity: fromHeat(layer.from) }}
          />
        ))}
        <rect
          x="112"
          y="30"
          width="160"
          height="14"
          rx="3"
          stroke="#FFE2B0"
          strokeWidth="1"
          style={{ opacity: fromHeat(2, 2, 0.5) }}
        />
      </svg>

      {/* Sparks only once the bar passes heat 3 */}
      <div
        className="absolute inset-x-0 top-[18.75%] h-0 [--forge-spark-rise:-25cqw]"
        style={{ opacity: fromHeat(3) }}
      >
        {SPARKS.map((s) => (
          <span
            key={s.left}
            className="forge-spark"
            style={
              {
                left: s.left,
                animationDuration: s.duration,
                animationDelay: s.delay,
                "--forge-spark-dx": s.dx,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
