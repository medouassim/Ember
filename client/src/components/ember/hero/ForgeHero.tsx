import ForgeButton from "../ForgeButton";
import { EARLY_ACCESS_HREF, EARLY_ACCESS_LABEL } from "../emberTheme";
import AnvilStatic from "../forge/AnvilStatic";
import ForgeStage from "../forge/ForgeStage";
import AcademyShowcase from "./AcademyShowcase";
import ForgeStages from "./ForgeStages";
import LightCone from "./LightCone";

// Server-rendered forge hero (hero-reference.html): headline under the fire
// stream, light cone onto the anvil, the academies being forged, and the
// forging stages. All motion is CSS (forge.css) and stops under reduced motion.
export default function ForgeHero() {
  return (
    <div className="relative overflow-hidden">
      <div className="relative mx-auto max-w-[1280px] px-6 md:px-12">
        <section aria-labelledby="forge-hero-title" className="relative pt-[120px] text-center">
          <div className="relative z-[2]">
            <p className="forge-intro flex items-center justify-center gap-4 font-forge-mono text-[13px] uppercase tracking-[0.18em] text-forge-heat-3">
              <span aria-hidden="true" className="h-px w-8 shrink-0 bg-[#4A2A18] sm:w-16" />
              <span>The forge for learning academies</span>
              <span aria-hidden="true" className="h-px w-8 shrink-0 bg-[#4A2A18] sm:w-16" />
            </p>

            <h1
              id="forge-hero-title"
              className="forge-intro-move my-7 font-forge-display text-[clamp(64px,9vw,136px)] font-black uppercase leading-[0.86] tracking-[-0.005em] text-forge-text"
            >
              Forge your
              <br />
              <span className="forge-ignite text-forge-heat-3 [text-shadow:0_0_56px_rgba(255,120,40,0.5)]">
                academy.
              </span>
            </h1>

            <p className="forge-intro mx-auto max-w-[560px] text-[19px] leading-[1.6] text-[#C2B8AD] [--forge-intro-delay:0.15s]">
              Bring your knowledge. Ember gives it shape: your brand, your instructors, your learning
              paths, and a gamified experience that keeps students coming back.
            </p>

            <div className="forge-intro mt-10 flex flex-wrap items-center justify-center gap-4 [--forge-intro-delay:0.3s]">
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

          {/* Zero-height forge layer: its top edge is the horizon the anvil stands on. */}
          <div aria-hidden="true" className="relative z-0 mt-[230px] h-0">
            <LightCone />
            <ForgeStage fallback={<AnvilStatic />} />
          </div>

          <AcademyShowcase />
        </section>

        <ForgeStages />
      </div>
    </div>
  );
}
