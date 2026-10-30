import { EMBER_CONTAINER } from "../emberTheme";
import InquiryForm from "../InquiryForm";
import SectionHeading from "../SectionHeading";

// The request: "what happens next" beside the inquiry form (stacked above it on
// phones). id="book" is the target of every "Request early access" link.
// Requests can be declined, so nothing here promises an academy or a response time.
const NEXT_STEPS = [
  { text: "We read your request.", heat: "var(--forge-heat-2)" },
  { text: "If it's a good fit, we open your academy and email you your owner account.", heat: "var(--forge-heat-3)" },
  { text: "You add your instructors and start building.", heat: "var(--forge-heat-4)" },
];

export default function RequestSection() {
  return (
    <section id="book" aria-labelledby="book-title" className={`${EMBER_CONTAINER} scroll-mt-8`}>
      <div className="border-t border-forge-line py-20">
        <SectionHeading id="book-title" title="Ready to build your academy?">
          Tell us what you teach and who it&apos;s for.
        </SectionHeading>

        <div className="mt-12 grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <h3 className="text-xl font-semibold leading-snug text-forge-text">What happens next</h3>
            <ol className="mt-4">
              {NEXT_STEPS.map((s, i) => (
                <li key={s.text} className="flex gap-4 border-t border-forge-line py-4 first:border-t-0">
                  <span
                    aria-hidden="true"
                    className="w-5 shrink-0 font-forge-display text-[28px] font-black leading-none"
                    style={{ color: s.heat }}
                  >
                    {i + 1}
                  </span>
                  <p className="pt-0.5 text-[15px] leading-[1.6] text-forge-muted">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>

          <InquiryForm />
        </div>
      </div>
    </section>
  );
}
