// Raw → Heat → Shape → Temper: each step's top border is one notch hotter on
// the heat scale. Target of the nav's "How it works" link (id="how").
const STAGES = [
  { step: "01 — RAW", text: "Bring your knowledge", border: "border-forge-heat-0", label: "text-forge-quiet" },
  // #D9654A instead of the reference's #C9553A, which fails AA at 12px.
  { step: "02 — HEAT", text: "We open your academy on Ember", border: "border-forge-heat-1", label: "text-[#D9654A]" },
  { step: "03 — SHAPE", text: "Add instructors and learning paths", border: "border-forge-heat-2", label: "text-forge-heat-2" },
  {
    step: "04 — TEMPER",
    text: "Students learn, level up, come back",
    border: "border-forge-heat-4 shadow-[0_-12px_24px_-12px_rgba(255,180,90,0.5)]",
    label: "text-forge-heat-4",
  },
];

export default function ForgeStages() {
  return (
    <section id="how" aria-label="How an academy is forged" className="relative z-[2] scroll-mt-8 py-[72px]">
      <ol className="flex flex-wrap gap-6">
        {STAGES.map((s) => (
          <li key={s.step} className={`flex-[1_1_220px] border-t-[3px] pt-[18px] ${s.border}`}>
            <div className={`font-forge-mono text-xs tracking-[0.18em] ${s.label}`}>{s.step}</div>
            <div className="mt-2 text-base">{s.text}</div>
          </li>
        ))}
      </ol>
    </section>
  );
}
