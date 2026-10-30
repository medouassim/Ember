"use client";

import { useId, useState } from "react";
import { FORGE_FOCUS } from "../emberTheme";

// The owner's branding, in miniature: a mock academy screen that takes the
// picked colour. Demo colours standing for a tenant's own, not Ember's palette.
// Each has the text colour (forge-ink or forge-text) that passes AA on it.
// The colour lives in --demo-primary on this component only: it never touches
// <html> or the academy theme variables.
const PRESETS = [
  { name: "Amber", hex: "#F59E0B", on: "var(--forge-ink)" },
  { name: "Violet", hex: "#7C3AED", on: "var(--forge-text)" },
  { name: "Teal", hex: "#0D9488", on: "var(--forge-ink)" },
  { name: "Crimson", hex: "#B91C1C", on: "var(--forge-text)" },
] as const;

const COLOR_EASE = "transition-colors duration-200 ease-out motion-reduce:transition-none";

export default function BrandingDemo() {
  const [picked, setPicked] = useState<(typeof PRESETS)[number]>(PRESETS[0]);
  const labelId = useId();

  return (
    <div
      className="w-full max-w-[280px]"
      style={{ "--demo-primary": picked.hex, "--demo-on-primary": picked.on } as React.CSSProperties}
    >
      <div
        role="img"
        aria-label={`An academy screen in ${picked.name.toLowerCase()}`}
        className="border border-forge-line-3 bg-forge-panel p-3"
      >
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className={`size-3 bg-[var(--demo-primary)] ${COLOR_EASE}`} />
          <span className="text-[13px] font-semibold text-forge-text">Your academy</span>
        </div>
        <div className="mt-3 flex items-center gap-2 bg-forge-line px-2 py-1.5 text-xs text-forge-text">
          <span aria-hidden="true" className={`h-3 w-0.5 bg-[var(--demo-primary)] ${COLOR_EASE}`} />
          Leaderboard
        </div>
        <div className="mt-3 h-1.5 bg-forge-line-2">
          <div className={`h-full w-3/5 bg-[var(--demo-primary)] ${COLOR_EASE}`} />
        </div>
        <div
          className={`mt-3 inline-flex px-3 py-1.5 text-xs font-semibold bg-[var(--demo-primary)] text-[color:var(--demo-on-primary)] ${COLOR_EASE}`}
        >
          Continue
        </div>
      </div>

      <div role="group" aria-labelledby={labelId} className="mt-3 flex items-center gap-3">
        <span id={labelId} className="mr-1 text-[13px] text-forge-muted">
          Try a color
        </span>
        {PRESETS.map((p) => (
          <button
            key={p.name}
            type="button"
            aria-label={p.name}
            aria-pressed={p.name === picked.name}
            title={p.name}
            onClick={() => setPicked(p)}
            className={`size-6 cursor-pointer rounded-full transition-shadow motion-reduce:transition-none aria-pressed:shadow-[0_0_0_2px_var(--forge-bg),0_0_0_3.5px_var(--forge-text)] ${FORGE_FOCUS}`}
            style={{ background: p.hex }}
          />
        ))}
      </div>
    </div>
  );
}
