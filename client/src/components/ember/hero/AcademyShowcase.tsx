import { EMBER_DEEP } from "../emberTheme";

// What gets forged: COOD, an academy running on Ember, as a student sees it.
// Sits in the hero's right column from 1024px, centred under the copy below.

const CHAMFER_20 =
  "polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 20px 100%, 0 calc(100% - 20px))";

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

export function LockIcon() {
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
  // One-off border colours are inline: globals.css overrides border-[#…] classes.
  return (
    <div
      className="flex items-center justify-between border px-3 py-1.5 text-sm text-[#8A7F74]"
      style={{ borderColor: "#241C17" }}
    >
      <span>{label}</span>
      <LockIcon />
    </div>
  );
}

export default function AcademyShowcase() {
  return (
    <figure className="forge-intro relative mx-auto w-full max-w-[340px] text-left [--forge-intro-delay:0.45s]">
      <figcaption className="sr-only">
        Preview of COOD, an academy running on Ember: a student&apos;s tower of floors that unlock
        in order, with XP, a new rank and a note from the AI tutor.
      </figcaption>

      <div aria-hidden="true" className="relative">
        {/* Warm bloom under the card, as under the old hero's preview card */}
        <div
          className="pointer-events-none absolute -inset-6 rounded-3xl opacity-30 blur-3xl"
          style={{ background: `radial-gradient(circle, ${EMBER_DEEP}, transparent 70%)` }}
        />

        <div className="absolute -top-6 -left-4 z-[3] -rotate-4 border border-forge-heat-2 bg-forge-bg px-2.5 py-1.5 font-forge-mono text-[11px] tracking-[0.2em] text-forge-heat-3 sm:-left-8">
          FORGED ON EMBER
        </div>

        <div className="relative border bg-forge-panel" style={{ clipPath: CHAMFER_20, borderColor: "#4A2E1C" }}>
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
      </div>
    </figure>
  );
}
