import { EMBER_CONTAINER } from "../emberTheme";
import SectionHeading from "../SectionHeading";
import AnvilStatic from "./AnvilStatic";
import ForgeStage from "./ForgeStage";

// "How it works": the anvil (static now, the 3D scene from Session B) above the
// owner's four steps, Raw → Heat → Shape → Temper. Each step's top border is one
// notch hotter on the heat scale. Target of the nav's and footer's "/#how".
const STEPS = [
  {
    step: "01 — RAW",
    title: "Bring your knowledge",
    text: "Tell us what you teach and who you teach it to. That's the raw material.",
    border: "border-forge-heat-1",
    // #D9654A instead of heat-1 (#8E2A12), which fails AA as 12px text.
    label: "text-[#D9654A]",
  },
  {
    step: "02 — HEAT",
    title: "We open your academy on Ember",
    text: "We review your request, then open your academy with its own look and an owner account for you.",
    border: "border-forge-heat-2",
    label: "text-forge-heat-2",
  },
  {
    step: "03 — SHAPE",
    title: "Add instructors and learning paths",
    text: "Invite your instructors, set up paths and floors, and write lessons, checkpoints and written questions. No code.",
    border: "border-forge-heat-3",
    label: "text-forge-heat-3",
  },
  {
    step: "04 — TEMPER",
    title: "Students learn, level up, come back",
    text: "Students climb floor by floor, earn XP and ranks, get help from your AI tutor and compete on your leaderboard.",
    border: "border-forge-heat-4 shadow-[0_-12px_24px_-12px_rgba(255,180,90,0.5)]",
    label: "text-forge-heat-4",
  },
];

export default function ForgeSection() {
  return (
    <section id="how" aria-labelledby="how-title" className={`${EMBER_CONTAINER} scroll-mt-8`}>
      <div className="border-t border-forge-line pt-16 pb-20">
        <SectionHeading id="how-title" title="How it works">
          Four steps from what you teach to your own academy on Ember.
        </SectionHeading>

        <div className="mt-8">
          <ForgeStage fallback={<AnvilStatic />} />
        </div>

        <ol className="mt-10 grid gap-8 lg:grid-cols-4 lg:gap-6">
          {STEPS.map((s) => (
            <li key={s.step} className={`border-t-[3px] pt-[18px] ${s.border}`}>
              <div className={`font-forge-mono text-xs tracking-[0.18em] ${s.label}`}>{s.step}</div>
              <h3 className="mt-2 text-[17px] font-semibold text-forge-text">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.6] text-forge-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
