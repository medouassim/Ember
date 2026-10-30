import { EMBER_CONTAINER } from "../emberTheme";
import SectionHeading from "../SectionHeading";
import AnvilStatic from "./AnvilStatic";
import ForgedAcademyCard from "./ForgedAcademyCard";
import ForgeStage from "./ForgeStage";
import ForgeStory from "./ForgeStory";

// "How it works": the owner's four steps, labelled with forging stages and
// temperatures (the heat colour is on the dot, border and connector, not the text),
// set around the anvil (static now, the 3D scene from Session B) and the academy
// forged on it. Server-rendered in its final state; ForgeStory picks the layout
// (forge.css: four corners scaled to fit, or the static sketch) and plays it.
// Target of the nav's and footer's "/#how".
const STEPS = [
  {
    label: "Raw · 20°C",
    title: "Bring your knowledge",
    text: "Tell us what you teach and who you teach it to. That's the raw material.",
    heat: "var(--forge-heat-0)",
  },
  {
    label: "Heat · 1,200°C",
    title: "We open your academy on Ember",
    text: "We review your request, then open your academy with its own look and an owner account for you.",
    heat: "var(--forge-heat-4)",
  },
  {
    label: "Shape · 900°C",
    title: "Add instructors and learning paths",
    text: "Invite your instructors, set up paths and floors, and write lessons, checkpoints and written questions. No code.",
    heat: "var(--forge-heat-2)",
  },
  {
    label: "Temper · 250°C",
    title: "Students learn and come back",
    text: "Students climb floor by floor, earn XP and ranks, get help from your AI tutor and compete on your leaderboard.",
    heat: "var(--forge-heat-1)",
  },
];

// Without JS the pre-paint guard (.forge-guarded in forge.css) is never lifted,
// so this lifts it: everything shows in its final state.
const NO_JS_REVEAL =
  "<style>.forge-guarded [data-forge-step],.forge-guarded [data-forge-card],.forge-guarded [data-forge-card-glow]{opacity:1;animation:none}.forge-guarded{--forge-heat:1;animation:none}</style>";

export default function ForgeSection() {
  return (
    <section id="how" aria-labelledby="how-title" className={`${EMBER_CONTAINER} scroll-mt-8`}>
      <noscript dangerouslySetInnerHTML={{ __html: NO_JS_REVEAL }} />
      <ForgeStory>
        <SectionHeading id="how-title" title="How it works">
          Four steps from what you teach to your own academy on Ember.
        </SectionHeading>

        <div data-forge-scene-body className="forge-scene-body relative mt-8">
          <ol className="forge-steps relative">
            {STEPS.map((s) => (
              <li
                key={s.label}
                data-forge-step
                className="relative"
                style={{ "--forge-step-heat": s.heat } as React.CSSProperties}
              >
                <p className="flex items-center gap-2 text-[13px] leading-5 text-forge-muted">
                  <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: s.heat }} />
                  {s.label}
                </p>
                <h3 className="mt-2 text-[length:var(--forge-title-size)] font-semibold leading-snug text-forge-text">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-[length:var(--forge-text-size)] leading-[1.6] text-forge-muted">{s.text}</p>
              </li>
            ))}
          </ol>

          {/* Step → anvil connectors, above the (opaque) 3D canvas and below the forged card;
              ForgeStory lays out the paths for the current layout */}
          <svg
            aria-hidden="true"
            data-forge-connectors
            className="forge-connectors pointer-events-none absolute inset-0 z-[1] h-full w-full overflow-visible"
            fill="none"
          >
            {STEPS.map((s) => (
              <path key={s.label} data-forge-connector strokeWidth="1.5" style={{ stroke: s.heat }} />
            ))}
            {/* Tails from each drawn connector to its live point on the turning 3D anvil */}
            {STEPS.map((s) => (
              <line key={s.label} data-forge-tail strokeWidth="1.5" strokeLinecap="round" style={{ stroke: s.heat }} />
            ))}
          </svg>

          <div data-forge-anvil className="forge-anvil relative">
            <ForgeStage fallback={<AnvilStatic />} />
            <ForgedAcademyCard />
          </div>
        </div>
      </ForgeStory>
    </section>
  );
}
