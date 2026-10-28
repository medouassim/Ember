import { useId } from "react";
import { FORGE_ANVIL_LEFT, FORGE_ANVIL_SPAN } from "./forgeGeometry";

// Flat anvil from hero-reference.html: the same silhouette forge-3d-reference.html
// extrudes, so the 3D scene can replace it in place. The viewBox is cropped at the
// working face (y 46), so this box's top edge is the face the COOD card stands on.
// Placed in % of the ForgeStage so the face centre sits on the page axis.
const ANVIL_PATH =
  "M66 46 L336 46 L336 80 L276 80 C254 80 244 94 244 112 L244 124 L286 124 L298 158 L86 158 L98 124 L140 124 L140 112 C140 94 130 80 108 80 L76 80 C46 80 22 70 2 57 C24 52 44 46 66 46 Z";

// Sparks leave the hot seam at the card's two bottom corners (x 23.3% and 82.5%
// of this box) and drift outward, away from the card.
const SPARKS = [
  { left: "23%", dx: "-16px", duration: "3.2s", delay: "0s" },
  { left: "25%", dx: "-26px", duration: "4.1s", delay: "1.4s" },
  { left: "24%", dx: "-8px", duration: "3.6s", delay: "2.6s" },
  { left: "82%", dx: "16px", duration: "3.4s", delay: "0.7s" },
  { left: "80%", dx: "26px", duration: "4.4s", delay: "2s" },
  { left: "83%", dx: "8px", duration: "3.8s", delay: "3.1s" },
];

export default function AnvilStatic() {
  const id = useId();
  const ironId = `${id}-iron`;
  const rimId = `${id}-rim`;

  return (
    <div
      className="absolute bottom-0"
      style={{ left: FORGE_ANVIL_LEFT, width: FORGE_ANVIL_SPAN, aspectRatio: "380 / 114" }}
    >
      {/* Heat from the seam spilling onto the face, centred on the face (x 201 of 380) */}
      <div
        className="forge-flicker absolute left-[17.9%] top-[-30%] h-[60%] w-[70%] blur-[10px]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(255,210,150,0.75), rgba(255,140,50,0.45) 35%, rgba(142,42,18,0.18) 60%, rgba(11,8,6,0) 75%)",
        }}
      />

      <svg viewBox="0 46 380 114" fill="none" className="absolute inset-0 h-full w-full overflow-visible">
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
        </defs>
        <path d={ANVIL_PATH} fill={`url(#${ironId})`} stroke="#5A3018" strokeWidth="1.2" />
        <path d="M66 46 L336 46" stroke={`url(#${rimId})`} strokeWidth="2" />
        <path d="M98 124 L286 124" stroke="#3A2418" strokeWidth="1" />
      </svg>

      <div className="absolute inset-x-0 top-0 h-0">
        {SPARKS.map((s) => (
          <span
            key={`${s.left}-${s.delay}`}
            className="forge-spark"
            style={
              {
                left: s.left,
                animationDuration: s.duration,
                animationDelay: s.delay,
                "--forge-spark-dx": s.dx,
                "--forge-spark-rise": "-170px",
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
