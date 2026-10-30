import EmberLogo from "../EmberLogo";
import { LockIcon } from "../hero/AcademyShowcase";
import { FORGE_CARD_BOTTOM, FORGE_CARD_LEFT } from "./forgeGeometry";

// The forged result: a generic academy that rises above the anvil at the end of
// "How it works", leaving the hot bar, its glow and sparks visible beneath it.
// Not COOD and no numbers. Decorative, since the steps tell the story, and it
// never takes clicks or drags (the 3D canvas under it does). ForgeStory animates
// [data-forge-card] and [data-forge-card-glow], and plays the cooling edge
// (forge.css) on landing; the server HTML is the final, cooled state.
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
      {/* Warm light on the card's underside, from the bar below it */}
      <div
        data-forge-card-glow
        className="absolute -bottom-10 left-1/2 h-24 w-[160%] -translate-x-1/2 rounded-[50%] blur-xl"
        style={{
          background:
            "radial-gradient(ellipse at center, color-mix(in srgb, var(--forge-heat-3) 70%, transparent), color-mix(in srgb, var(--forge-heat-2) 35%, transparent) 45%, transparent 70%)",
        }}
      />

      {/* Unclipped, so the cooling edge's glow follows the chamfer */}
      <div data-forge-card className="relative">
        <div
          data-forge-card-panel
          className="relative border border-forge-line-3 bg-forge-panel px-3 pt-2.5 pb-4 text-left"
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

          {/* The bar's warmth on the bottom edge, below the text */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2.5"
            style={{ background: "linear-gradient(to top, color-mix(in srgb, var(--forge-heat-3) 30%, transparent), transparent)" }}
          />
          {/* Maker's mark: a small flame stamped in the square corner */}
          <EmberLogo variant="mono" className="absolute right-1.5 bottom-1 h-[11px] w-[7px] text-forge-quiet opacity-40" />
        </div>
      </div>
    </div>
  );
}
