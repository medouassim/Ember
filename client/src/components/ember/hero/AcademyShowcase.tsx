import { FORGE_BELOW_FACE, FORGE_SIDE_OFFSET } from "../forge/forgeGeometry";

// What gets forged: COOD standing on the anvil's face, flanked by two smaller,
// dimmed example academies on the same baseline (hidden below 768px).
// Rendered inside ForgeHero's forge block; the COOD card is in normal flow
// directly above the anvil spacer, so its bottom edge is the face line.

const CHAMFER_20 =
  "polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 20px 100%, 0 calc(100% - 20px))";

// Same heat run as the old hot bar: deep red ends, white-hot centre.
const SEAM_GRADIENT = "linear-gradient(90deg, #8E2A12, #FF8A3D 25%, #FFF1D6 50%, #FF8A3D 75%, #8E2A12)";

type SideAcademy = {
  name: string;
  color: string;
  markShape: "rounded-md" | "rounded-full";
  units: { label: string; progress?: string }[];
};

// TODO(placeholder): fictional example academies, not real tenants. Replace
// with real ones or remove. Kept non-interactive and hidden from assistive tech.
const ATLAS: SideAcademy = {
  name: "Atlas Languages",
  color: "#3D7BE0",
  markShape: "rounded-md",
  units: [{ label: "Unit 4 · Past tenses", progress: "45%" }, { label: "Unit 5 · Travel talk" }],
};
const STUDIO_NORTH: SideAcademy = {
  name: "Studio North",
  color: "#8F6BE8",
  markShape: "rounded-full",
  units: [{ label: "Module 2 · Color theory", progress: "80%" }, { label: "Module 3 · Layout" }],
};

type FloorState = "locked" | "current";

// TODO(placeholder): illustrative floors. The real COOD floor names live only
// in the database (seeded floors are just "Floor 1"); swap in real ones.
const FLOORS: { label: string; state: FloorState }[] = [
  { label: "Floor 05 · Async and APIs", state: "locked" },
  { label: "Floor 04 · State and Data", state: "locked" },
  { label: "Floor 03 · Loops and Logic", state: "current" },
];

// TODO(placeholder): illustrative student numbers. 320 XP is consistent with
// the Debugger rank (300–699 XP) just reached via +50 XP.
const PREVIEW = { xp: "320", focusStreak: "12d", currentProgress: "68%", xpAwarded: "+50 XP" };

const DRIPS = ["0s", "0.6s", "1.2s"];
const SPLASH = [
  { x: "-12px", y: "-10px" },
  { x: "-5px", y: "-14px" },
  { x: "5px", y: "-14px" },
  { x: "12px", y: "-10px" },
];

function SideCard({ academy, side }: { academy: SideAcademy; side: "left" | "right" }) {
  return (
    <div
      aria-hidden="true"
      className="absolute z-[1] hidden w-[var(--forge-side-w)] text-left md:block"
      style={
        side === "left"
          ? { bottom: FORGE_BELOW_FACE, right: FORGE_SIDE_OFFSET }
          : { bottom: FORGE_BELOW_FACE, left: FORGE_SIDE_OFFSET }
      }
    >
      {/* Muted, not quiet: the light cone brightens the ground here (quiet was 4.1:1). */}
      <div className="mb-2 font-forge-mono text-[11px] uppercase tracking-[0.18em] text-forge-muted">
        Examples
      </div>
      <div className="border border-[#2A2420] bg-[#14110F] p-3 opacity-70 lg:p-3.5">
        <div className="flex items-center gap-2">
          <span className={`h-4 w-4 shrink-0 ${academy.markShape}`} style={{ background: academy.color }} />
          <span className="whitespace-nowrap text-[13px] font-semibold">{academy.name}</span>
        </div>
        {academy.units.map((unit, i) => (
          <div key={unit.label} className={i === 0 ? "mt-3" : "mt-2.5"}>
            <div className="whitespace-nowrap text-xs text-forge-muted">{unit.label}</div>
            <div className="mt-1.5 h-[3px] bg-[#2A2420]">
              {unit.progress && (
                <div className="h-[3px]" style={{ width: unit.progress, background: academy.color }} />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LockIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
      <rect x="2.5" y="6" width="9" height="6.5" stroke="currentColor" />
      <path d="M4.5 6V4.5a2.5 2.5 0 0 1 5 0V6" stroke="currentColor" />
    </svg>
  );
}

function Floor({ label, state }: { label: string; state: FloorState }) {
  if (state === "current") {
    return (
      <div className="border border-forge-heat-2 bg-[rgba(232,100,30,0.09)] px-3 py-2 shadow-[0_0_24px_rgba(232,100,30,0.2)]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold">{label}</span>
          <span className="font-forge-mono text-[11px] text-forge-heat-4">{PREVIEW.currentProgress}</span>
        </div>
        <div className="mt-1.5 h-[3px] bg-forge-line-2">
          <div
            className="h-[3px]"
            style={{
              width: PREVIEW.currentProgress,
              background: "linear-gradient(90deg, #8E2A12, #E8641E 60%, #FFD08A)",
            }}
          />
        </div>
      </div>
    );
  }

  // Locked text is #8A7F74 rather than the reference's #756B61, which fails AA.
  return (
    <div className="flex items-center justify-between border border-[#241C17] px-3 py-1.5 text-sm text-[#8A7F74]">
      <span>{label}</span>
      <LockIcon />
    </div>
  );
}

export default function AcademyShowcase() {
  return (
    <>
      <SideCard academy={ATLAS} side="left" />
      <SideCard academy={STUDIO_NORTH} side="right" />

      <figure className="forge-intro relative z-[2] mx-auto w-[var(--forge-card-w)] text-left [--forge-intro-delay:0.45s]">
        <figcaption className="sr-only">
          Preview of COOD, an academy running on Ember: a student&apos;s tower of floors that unlock
          in order, with XP, a new rank and a note from the AI tutor.
        </figcaption>

        <div aria-hidden="true" className="relative">
          {/* Second stream segment: drops from below the CTAs land on the card's top edge */}
          <span className="pointer-events-none absolute bottom-full left-1/2 -ml-px h-[var(--forge-drip-length)] w-0.5 bg-[linear-gradient(to_bottom,rgba(255,140,50,0),rgba(255,140,50,0.35))]">
            {DRIPS.map((delay) => (
              <span key={delay} className="forge-drip-drop" style={{ animationDelay: delay }} />
            ))}
          </span>
          <span className="pointer-events-none absolute left-1/2 top-0 z-[5]">
            {SPLASH.map((s) => (
              <span
                key={s.x + s.y}
                className="forge-splash"
                style={{ "--forge-splash-x": s.x, "--forge-splash-y": s.y } as React.CSSProperties}
              />
            ))}
          </span>

          <div className="absolute -top-6 -left-8 z-[3] -rotate-4 border border-forge-heat-2 bg-forge-bg px-2.5 py-1.5 font-forge-mono text-[11px] tracking-[0.2em] text-forge-heat-3">
            FORGED ON EMBER
          </div>

          <div className="border border-[#4A2E1C] bg-forge-panel" style={{ clipPath: CHAMFER_20 }}>
            <div className="flex items-center justify-between border-b border-forge-line-2 px-4 pt-3 pb-2.5">
              <span className="font-forge-mono text-sm font-medium tracking-[0.12em]">COOD</span>
              <div className="flex gap-3 font-forge-mono text-[11px] text-forge-quiet">
                <span>
                  XP <span className="text-forge-heat-4">{PREVIEW.xp}</span>
                </span>
                <span>
                  FOCUS STREAK <span className="text-forge-heat-4">{PREVIEW.focusStreak}</span>
                </span>
              </div>
            </div>

            <div className="border-b border-forge-line-2 bg-[#1C1510] px-4 py-2">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-baseline gap-2">
                  <span className="font-forge-mono text-[11px] tracking-[0.18em] text-forge-quiet">NEW RANK</span>
                  <span className="font-forge-display text-lg font-extrabold uppercase leading-none tracking-[0.02em] text-forge-heat-3">
                    Debugger
                  </span>
                </span>
                <span className="bg-[#FFB35C] px-1.5 py-0.5 font-forge-mono text-[11px] font-medium text-forge-ink">
                  {PREVIEW.xpAwarded}
                </span>
              </div>
              <div className="mt-1 text-xs text-forge-muted">
                <span className="font-semibold text-forge-text">Jimmy, AI tutor:</span> Ready for the next floor?
              </div>
            </div>

            <div className="px-4 pt-2.5 pb-3">
              {/* TODO(placeholder): "Frontend dev" is a real COOD path; "The tower" is mockup wording. */}
              <div className="mb-2 font-forge-mono text-[11px] tracking-[0.14em] text-forge-quiet">
                FRONTEND DEV · THE TOWER
              </div>
              <div className="flex flex-col gap-1">
                {FLOORS.map((floor) => (
                  <Floor key={floor.label} {...floor} />
                ))}
              </div>
            </div>
          </div>

          {/* Hot seam where the card meets the anvil face. Outside the clipped panel
              so its glow shows; it starts after the 20px bottom-left chamfer. */}
          <span
            className="pointer-events-none absolute bottom-0 left-5 right-0 h-[3px] translate-y-1/2"
            style={{
              background: SEAM_GRADIENT,
              boxShadow: "0 0 10px 2px rgba(255,140,50,0.6), 0 0 28px 6px rgba(232,100,30,0.3)",
            }}
          />
        </div>
      </figure>
    </>
  );
}
