// What gets forged: COOD's floor tower in the centre, flanked by two dimmed
// example academies in their own brand colours (hidden below 861px).
// Ported from hero-reference.html.

const CHAMFER_26 =
  "polygon(0 0, calc(100% - 26px) 0, 100% 26px, 100% 100%, 26px 100%, 0 calc(100% - 26px))";

type SideAcademy = {
  name: string;
  color: string;
  markShape: "rounded-lg" | "rounded-full";
  units: { label: string; progress?: string }[];
};

// TODO(placeholder): fictional example academies, not real tenants. Replace
// with real ones or remove. Kept non-interactive and hidden from assistive tech.
const ATLAS: SideAcademy = {
  name: "Atlas Languages",
  color: "#3D7BE0",
  markShape: "rounded-lg",
  units: [{ label: "Unit 4 · Past tenses", progress: "45%" }, { label: "Unit 5 · Travel talk" }],
};
const STUDIO_NORTH: SideAcademy = {
  name: "Studio North",
  color: "#8F6BE8",
  markShape: "rounded-full",
  units: [{ label: "Module 2 · Color theory", progress: "80%" }, { label: "Module 3 · Layout" }],
};

type FloorState = "locked" | "current" | "done";

// TODO(placeholder): illustrative floors. The real COOD floor names live only
// in the database (seeded floors are just "Floor 1"); swap in real ones.
const FLOORS: { label: string; state: FloorState }[] = [
  { label: "Floor 05 · Async and APIs", state: "locked" },
  { label: "Floor 04 · State and Data", state: "locked" },
  { label: "Floor 03 · Loops and Logic", state: "current" },
  { label: "Floor 02 · The DOM", state: "done" },
  { label: "Floor 01 · Foundations", state: "done" },
];

// TODO(placeholder): illustrative student numbers. 320 XP is consistent with
// the Debugger rank (300–699 XP) just reached via +50 XP.
const PREVIEW = { xp: "320", focusStreak: "12d", currentProgress: "68%", xpAwarded: "+50 XP" };

function SideCard({ academy, side }: { academy: SideAcademy; side: "left" | "right" }) {
  return (
    <div
      aria-hidden="true"
      className="absolute top-14 hidden w-[340px] border border-[#2A2420] bg-[#14110F] p-[22px] opacity-50 min-[861px]:block"
      style={
        side === "left"
          ? { left: "calc(50% - 520px)", transform: "rotate(-4deg)" }
          : { right: "calc(50% - 520px)", transform: "rotate(4deg)" }
      }
    >
      <div className="flex items-center gap-3">
        <span className={`h-8 w-8 ${academy.markShape}`} style={{ background: academy.color }} />
        <span className="text-base font-semibold">{academy.name}</span>
      </div>
      {academy.units.map((unit, i) => (
        <div key={unit.label}>
          <div className={`${i === 0 ? "mt-[22px]" : "mt-5"} text-sm text-forge-muted`}>{unit.label}</div>
          <div className="mt-2.5 h-1 bg-[#2A2420]">
            {unit.progress && (
              <div className="h-1" style={{ width: unit.progress, background: academy.color }} />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <rect x="2.5" y="6" width="9" height="6.5" stroke="currentColor" />
      <path d="M4.5 6V4.5a2.5 2.5 0 0 1 5 0V6" stroke="currentColor" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M2.5 7.5l3 3 6-7" stroke="#E8641E" strokeWidth="1.5" />
    </svg>
  );
}

function Floor({ label, state }: { label: string; state: FloorState }) {
  if (state === "current") {
    return (
      <div className="border border-forge-heat-2 bg-[rgba(232,100,30,0.09)] px-3.5 py-[15px] shadow-[0_0_28px_rgba(232,100,30,0.2)]">
        <div className="flex items-center justify-between">
          <span className="text-[15px] font-semibold">{label}</span>
          <span className="font-forge-mono text-xs text-forge-heat-4">{PREVIEW.currentProgress}</span>
        </div>
        <div className="mt-3 h-1 bg-forge-line-2">
          <div
            className="h-1"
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
    <div
      className={`flex items-center justify-between px-3.5 py-[13px] text-[15px] border ${
        state === "locked" ? "border-[#241C17] text-[#8A7F74]" : "border-[#3A2418] text-forge-muted"
      }`}
    >
      <span>{label}</span>
      {state === "locked" ? <LockIcon /> : <CheckIcon />}
    </div>
  );
}

export default function AcademyShowcase() {
  return (
    <div className="forge-intro relative z-[2] mt-10 h-[540px] text-left [--forge-intro-delay:0.45s]">
      <SideCard academy={ATLAS} side="left" />
      <SideCard academy={STUDIO_NORTH} side="right" />

      <figure className="relative mx-auto max-w-[440px]">
        <figcaption className="sr-only">
          Preview of COOD, an academy running on Ember: a student&apos;s tower of floors that unlock
          in order, with XP, a new rank and a note from the AI tutor.
        </figcaption>

        <div aria-hidden="true">
          <div className="absolute -top-3.5 left-5 z-[3] -rotate-4 border border-forge-heat-2 bg-forge-bg px-3 py-[7px] font-forge-mono text-[11px] tracking-[0.2em] text-forge-heat-3">
            FORGED ON EMBER
          </div>

          {/* The reference's upward glow is a box-shadow that its own clip-path
              hides; drop-shadow on this wrapper follows the chamfer instead. */}
          <div className="drop-shadow-[0_-20px_30px_rgba(255,140,50,0.18)]">
            <div className="border border-[#4A2E1C] bg-forge-panel" style={{ clipPath: CHAMFER_26 }}>
              <div className="flex items-center justify-between border-b border-forge-line-2 px-[22px] pt-[22px] pb-4">
                <span className="font-forge-mono text-[15px] font-medium tracking-[0.12em]">COOD</span>
                <div className="flex gap-4 font-forge-mono text-xs text-forge-quiet">
                  <span>
                    XP <span className="text-forge-heat-4">{PREVIEW.xp}</span>
                  </span>
                  <span>
                    FOCUS STREAK <span className="text-forge-heat-4">{PREVIEW.focusStreak}</span>
                  </span>
                </div>
              </div>
              <div className="px-[22px] pt-5 pb-7">
                {/* TODO(placeholder): "Frontend dev" is a real COOD path; "The tower" is mockup wording. */}
                <div className="mb-3.5 font-forge-mono text-xs tracking-[0.14em] text-forge-quiet">
                  FRONTEND DEV · THE TOWER
                </div>
                <div className="flex flex-col gap-2">
                  {FLOORS.map((floor) => (
                    <Floor key={floor.label} {...floor} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="absolute right-0 -bottom-14 z-[4] w-[260px] border border-[#6B3517] bg-[#1C1510] px-[18px] py-4 shadow-[0_0_40px_rgba(232,100,30,0.25),0_20px_40px_rgba(0,0,0,0.5)] min-[861px]:-right-[170px] min-[861px]:bottom-9">
            <div className="flex items-center justify-between">
              <span className="font-forge-mono text-[11px] tracking-[0.18em] text-forge-quiet">NEW RANK</span>
              <span className="bg-[#FFB35C] px-2 py-[3px] font-forge-mono text-xs font-medium text-forge-ink">
                {PREVIEW.xpAwarded}
              </span>
            </div>
            <div className="mt-1.5 font-forge-display text-[30px] font-extrabold uppercase tracking-[0.02em] text-forge-heat-3">
              Debugger
            </div>
            <div className="mt-2.5 border-t border-forge-line-2 pt-2.5 text-[13px] leading-normal text-forge-muted">
              <span className="font-semibold text-forge-text">Jimmy, AI tutor:</span> that loop finally
              clicked. Ready for the next floor?
            </div>
          </div>
        </div>
      </figure>
    </div>
  );
}
