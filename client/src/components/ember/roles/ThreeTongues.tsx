import { useId } from "react";

// Ember's secondary mark (docs/ember-redesign/ember-mark-three-tongues.svg,
// viewBox 64x64): three tongues of flame on a bar, one per role. Each tongue is
// drawn twice: a dim base and a lit, glowing copy whose opacity forge.css drives
// (rest, hover, the first-view sequence). Always decorative.
export const ROLE_TONGUES = [
  { role: "owner", d: "M11 52 C10 42 14 34 19 27 C18 36 23 43 23 52 Z" },
  { role: "instructor", d: "M25 52 C24 38 28 24 34 6 C33 18 40 34 39 52 Z" },
  { role: "student", d: "M41 52 C40 41 44 32 50 22 C49 32 54 41 53 52 Z" },
] as const;

export type Role = (typeof ROLE_TONGUES)[number]["role"];

export default function ThreeTongues({ className }: { className?: string }) {
  const id = useId();
  const heatId = `${id}-heat`;
  const glowId = `${id}-glow`;

  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" overflow="visible" className={className}>
      <defs>
        {/* Hottest at the base, as in the main mark */}
        <linearGradient id={heatId} gradientUnits="userSpaceOnUse" x1="0" y1="52" x2="0" y2="6">
          <stop offset="0" style={{ stopColor: "var(--forge-heat-4)" }} />
          <stop offset="0.45" style={{ stopColor: "var(--forge-heat-3)" }} />
          <stop offset="1" style={{ stopColor: "var(--forge-heat-2)" }} />
        </linearGradient>
        <filter id={glowId} x="-60%" y="-30%" width="220%" height="160%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <path d="M6 56 H58 V62 H6 Z" style={{ fill: "var(--forge-line-3)" }} />
      {ROLE_TONGUES.map((t, i) => (
        <g key={t.role} data-tongue={t.role} style={{ "--forge-tongue-i": i } as React.CSSProperties}>
          <path d={t.d} style={{ fill: "var(--forge-heat-1)" }} />
          <path className="forge-tongue-lit" d={t.d} fill={`url(#${heatId})`} filter={`url(#${glowId})`} />
        </g>
      ))}
    </svg>
  );
}
