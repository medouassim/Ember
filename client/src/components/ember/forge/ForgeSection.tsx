import { EMBER_CONTAINER } from "../emberTheme";
import SectionHeading from "../SectionHeading";
import AnvilStatic from "./AnvilStatic";
import ForgedAcademyCard from "./ForgedAcademyCard";
import ForgeStage from "./ForgeStage";
import ForgeStory from "./ForgeStory";

// "How it works": the owner's four steps, labelled with forging temperatures,
// around the anvil (static now, the 3D scene from Session B) and the academy
// forged on it. Server-rendered in its final state; ForgeStory plays it.
// Layout (forge.css): four corners from FORGE_SCENE_QUERY, stacked below it.
// Target of the nav's and footer's "/#how".
const STEPS = [
  {
    temp: "20°C",
    title: "Bring your knowledge",
    text: "Tell us what you teach and who you teach it to. That's the raw material.",
    heat: "var(--forge-heat-0)",
    // forge-quiet, not heat-0 (1.84:1): the temperature is text and needs AA.
    tempColor: "text-forge-quiet",
  },
  {
    temp: "1,200°C",
    title: "We open your academy on Ember",
    text: "We review your request, then open your academy with its own look and an owner account for you.",
    heat: "var(--forge-heat-4)",
    tempColor: "text-forge-heat-4",
  },
  {
    temp: "900°C",
    title: "Add instructors and learning paths",
    text: "Invite your instructors, set up paths and floors, and write lessons, checkpoints and written questions. No code.",
    heat: "var(--forge-heat-2)",
    tempColor: "text-forge-heat-2",
  },
  {
    temp: "250°C",
    title: "Students learn and come back",
    text: "Students climb floor by floor, earn XP and ranks, get help from your AI tutor and compete on your leaderboard.",
    heat: "var(--forge-heat-1)",
    // #D9654A, not heat-1 (2.37:1), as for the old deep-red step label.
    tempColor: "text-[#D9654A]",
  },
];

// Runs while the page is parsed, before the scene paints: a <style> in <head>
// hides the animated parts so the final state doesn't flash before ForgeStory
// resets it to the start (ForgeStory then removes it). A style element rather
// than a class, because React would see a changed <html> class as a hydration
// mismatch. Never under reduced motion; without JS it never runs; and if the
// scripts never arrive, the timer shows everything.
const FLASH_GUARD = `(function(){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;var s=document.createElement("style");s.id="forge-anim";s.textContent="[data-forge-step],[data-forge-card],[data-forge-card-glow]{opacity:0}[data-forge-heatline]{transform:scaleY(0)}.forge-scene{--forge-heat:0}";document.head.appendChild(s);setTimeout(function(){s.remove()},4000)})()`;

export default function ForgeSection() {
  return (
    <section id="how" aria-labelledby="how-title" className={`${EMBER_CONTAINER} scroll-mt-8`}>
      <script dangerouslySetInnerHTML={{ __html: FLASH_GUARD }} />
      <ForgeStory>
        <SectionHeading id="how-title" title="How it works">
          Four steps from what you teach to your own academy on Ember.
        </SectionHeading>

        <div data-forge-scene-body className="forge-scene-body relative mt-8">
          <ol className="forge-steps relative">
            {STEPS.map((s) => (
              <li
                key={s.temp}
                data-forge-step
                className="relative"
                style={{ "--forge-step-heat": s.heat } as React.CSSProperties}
              >
                <span aria-hidden="true" data-forge-heatline />
                <p className={`font-forge-display text-[44px] font-black leading-none ${s.tempColor}`}>{s.temp}</p>
                <h3 className="mt-3 text-[17px] font-semibold text-forge-text">{s.title}</h3>
                <p className="mt-1.5 text-[15px] leading-[1.6] text-forge-muted">{s.text}</p>
              </li>
            ))}
          </ol>

          {/* Step → anvil connectors; ForgeStory lays out the paths in the four-corner layout */}
          <svg
            aria-hidden="true"
            data-forge-connectors
            className="forge-connectors pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            fill="none"
          >
            {STEPS.map((s) => (
              <path key={s.temp} data-forge-connector strokeWidth="1.5" style={{ stroke: s.heat }} />
            ))}
          </svg>

          <div data-forge-anvil className="forge-anvil relative mx-auto w-full max-w-[640px]">
            <ForgeStage fallback={<AnvilStatic />} />
            <ForgedAcademyCard />
          </div>
        </div>
      </ForgeStory>
    </section>
  );
}
