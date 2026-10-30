import type { Metadata } from "next";
import EmberFooter from "@/components/ember/EmberFooter";
import EmberNav from "@/components/ember/EmberNav";
import ForgeButton from "@/components/ember/ForgeButton";
import SectionHeading from "@/components/ember/SectionHeading";
import { EARLY_ACCESS_HREF, EARLY_ACCESS_LABEL, EMBER_CONTAINER } from "@/components/ember/emberTheme";

export const metadata: Metadata = { title: "Pricing" };

// One honest plan while academies open one by one. Every line in INCLUDED
// exists in the app today; check before adding one. No other claims.
const INCLUDED = [
  "Your own colors and tagline",
  "Instructors and learning paths with floors",
  "Lessons, checkpoints and AI-graded one-to-ones",
  "XP, ranks and a leaderboard",
  "An AI tutor with its own name and personality",
  "A Pomodoro timer for students",
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-forge-bg font-forge-body text-forge-text">
      <EmberNav />
      <main className={`${EMBER_CONTAINER} pt-16 pb-24 md:pt-24`}>
        <SectionHeading as="h1" title="Early access: free">
          We&apos;re opening academies one by one. While we do, Ember is free: everything
          that exists today, for your whole academy.
        </SectionHeading>

        <section aria-labelledby="included-title" className="mx-auto mt-12 max-w-[560px]">
          <div className="border border-forge-line-3 bg-forge-panel p-8 md:p-10">
            <h2 id="included-title" className="text-xl font-semibold leading-snug text-forge-text">
              Included
            </h2>
            <ul className="mt-5 space-y-3">
              {INCLUDED.map((item) => (
                <li key={item} className="flex items-baseline gap-3 text-[15px] leading-[1.6] text-forge-muted">
                  <span aria-hidden="true" className="size-2 shrink-0 translate-y-[-1px] rounded-full bg-forge-heat-3" />
                  {item}
                </li>
              ))}
            </ul>
            <ForgeButton href={EARLY_ACCESS_HREF} variant="primary" className="mt-8">
              {EARLY_ACCESS_LABEL}
            </ForgeButton>
          </div>
          <p className="mt-6 text-center text-[15px] leading-[1.6] text-forge-muted">
            Paid plans will come later, and we&apos;ll tell you before anything changes.
          </p>
        </section>
      </main>
      <EmberFooter />
    </div>
  );
}
