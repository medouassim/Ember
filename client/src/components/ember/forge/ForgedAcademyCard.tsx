import { LockIcon } from "../hero/AcademyShowcase";
import { FORGE_CARD_BOTTOM, FORGE_CARD_LEFT } from "./forgeGeometry";

// The forged result: a generic academy standing on the anvil's face, over the
// cooled bar, at the end of "How it works". Not COOD and no numbers. Decorative,
// since the steps tell the story, and it never takes clicks (the 3D canvas
// under it does). ForgeStory animates [data-forge-card] and
// [data-forge-card-glow]; the server HTML is the final state.
const CHAMFER_12 =
  "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))";

const LOCKED_FLOORS = ["Floor 2", "Floor 3"];

export default function ForgedAcademyCard() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-[2] w-[clamp(140px,40%,208px)] -translate-x-1/2"
      style={{ left: FORGE_CARD_LEFT, bottom: FORGE_CARD_BOTTOM }}
    >
      {/* Warm glow where it lands, so the cooled end of the story isn't its darkest moment */}
      <div
        data-forge-card-glow
        className="absolute -bottom-10 left-1/2 h-24 w-[160%] -translate-x-1/2 rounded-[50%] blur-xl"
        style={{
          background:
            "radial-gradient(ellipse at center, color-mix(in srgb, var(--forge-heat-3) 70%, transparent), color-mix(in srgb, var(--forge-heat-2) 35%, transparent) 45%, transparent 70%)",
        }}
      />

      <div
        data-forge-card
        className="relative border border-forge-line-3 bg-forge-panel px-3 pt-2.5 pb-3 text-left"
        style={{ clipPath: CHAMFER_12 }}
      >
        <div className="font-forge-mono text-[11px] uppercase tracking-[0.16em] text-forge-text">Your academy</div>
        <div className="mt-0.5 text-xs text-forge-muted">Your first path</div>
        <div className="mt-2.5 flex flex-col gap-1">
          <div className="border border-forge-heat-2 bg-forge-heat-2/10 px-2 py-1 text-xs font-semibold text-forge-text">
            Floor 1
          </div>
          {LOCKED_FLOORS.map((floor) => (
            <div
              key={floor}
              className="flex items-center justify-between border border-forge-line-2 px-2 py-1 text-xs text-[#8A7F74]"
            >
              {floor}
              <LockIcon />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
