import ForgeButton from "../ForgeButton";
import { EARLY_ACCESS_HREF, EARLY_ACCESS_LABEL, EMBER_DEEP, EMBER_GRADIENT } from "../emberTheme";
import AcademyShowcase from "./AcademyShowcase";
import ForgeStages from "./ForgeStages";

// Server-rendered hero in the old landing's layout and warmth (main @ 21114a4):
// copy on the left, the COOD card on the right from 1024px, stacked below that.
// All motion is CSS (forge.css) and stops under reduced motion.
export default function ForgeHero() {
  return (
    <>
      {/* Clips sideways only, so the glow can spread up behind the nav without an edge */}
      <div className="relative overflow-x-clip">
        {/* The old hero's warm glow: same size, colour, opacity and blur */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 left-1/2 h-175 w-175 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-[140px]"
          style={{ background: `radial-gradient(circle, ${EMBER_DEEP}, transparent 70%)` }}
        />

        <section
          aria-labelledby="forge-hero-title"
          className="relative mx-auto grid max-w-[1280px] items-center gap-12 px-6 pt-6 pb-16 md:px-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16"
        >
          <div>
            <p className="forge-intro flex items-center gap-4 font-forge-mono text-[13px] uppercase tracking-[0.18em] text-forge-heat-3">
              <span aria-hidden="true" className="h-px w-8 shrink-0 bg-[#4A2A18] sm:w-12" />
              <span>The forge for learning academies</span>
            </p>

            <h1
              id="forge-hero-title"
              className="forge-intro-move mt-5 font-forge-display text-[clamp(44px,5.6vw,76px)] font-black uppercase leading-[0.92] text-forge-text"
            >
              We help you build{" "}
              {/* drop-shadow, not text-shadow: a text-shadow would paint over the clipped gradient */}
              <span
                className="forge-ignite"
                style={{
                  backgroundImage: EMBER_GRADIENT,
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                your own learning platform.
              </span>
            </h1>

            <p className="forge-intro mt-5 max-w-[640px] text-[17px] leading-[1.6] text-[#C2B8AD] [--forge-intro-delay:0.15s] md:text-[19px]">
              Build the school you wish you had. Instructors create the courses, students earn their way
              through it — <span className="text-[#FFC145]">XP</span>,{" "}
              <span className="text-[#FFC145]">AI tutor</span>,{" "}
              <span className="text-[#FFC145]">leaderboard</span> included.
            </p>

            <div className="forge-intro mt-8 flex flex-wrap items-center gap-4 [--forge-intro-delay:0.3s]">
              <ForgeButton href={EARLY_ACCESS_HREF} variant="primary">
                {EARLY_ACCESS_LABEL}
              </ForgeButton>
              <ForgeButton href="/academies/cood" variant="secondary">
                See COOD, forged on Ember
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </ForgeButton>
            </div>
          </div>

          <AcademyShowcase />
        </section>
      </div>

      <div className="relative mx-auto max-w-[1280px] px-6 md:px-12">
        <ForgeStages />
      </div>
    </>
  );
}
