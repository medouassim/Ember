import { EMBER_CONTAINER } from "../emberTheme";
import SectionHeading from "../SectionHeading";
import BrandingDemo from "./BrandingDemo";
import RolesFlame from "./RolesFlame";
import ThreeTongues, { type Role } from "./ThreeTongues";

// "One academy, three roles", around the three-tongue flame: one tongue per
// role, in the subline's order (owner left, instructor in the tallest middle
// tongue, student right). Hovering a role, or focus inside it, brightens its
// tongue (pure CSS, forge.css). Every sentence is checked against the app; see
// PLAN.md before changing the copy.
const ROLES: { role: Role; label: string; title: string; text: string }[] = [
  {
    role: "owner",
    label: "Owner",
    title: "Run your academy",
    text: "Set your academy's colors and tagline, add your instructors, and give your AI tutor its own name and personality. Your students only ever see your academy.",
  },
  {
    role: "instructor",
    label: "Instructor",
    title: "Build the paths",
    text: "Create paths and floors, then write lessons, checkpoints and one-to-ones that the AI grades. Reorder floors and lessons by drag and drop. No code.",
  },
  {
    role: "student",
    label: "Student",
    title: "Climb floor by floor",
    text: "Unlock floors in order, earn XP and ranks, ask the AI tutor when stuck, focus with a Pomodoro timer and see where you stand on the leaderboard.",
  },
];

export default function RolesSection() {
  return (
    <section id="roles" aria-labelledby="roles-title" className={`${EMBER_CONTAINER} scroll-mt-8`}>
      <div className="forge-roles border-t border-forge-line py-20">
        <SectionHeading id="roles-title" title="One academy, three roles">
          Owners shape it, instructors fill it, students climb it.
        </SectionHeading>

        <RolesFlame className="mx-auto mt-10 w-[120px]">
          <ThreeTongues className="block h-auto w-full" />
        </RolesFlame>

        {/* Thin rules between the roles: vertical side by side, horizontal stacked */}
        <div className="mt-10 grid lg:grid-cols-3">
          {ROLES.map((r, i) => (
            <div
              key={r.role}
              data-role={r.role}
              className={`py-8 first:pt-0 last:pb-0 lg:px-10 lg:py-0 lg:first:pl-0 lg:last:pr-0 ${
                i > 0 ? "border-forge-line max-lg:border-t lg:border-l" : ""
              }`}
            >
              <p className="flex items-center gap-2 text-[13px] leading-5 text-forge-muted">
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-forge-heat-3" />
                {r.label}
              </p>
              <h3 className="mt-2 text-xl font-semibold leading-snug text-forge-text">{r.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.6] text-forge-muted">{r.text}</p>
              {r.role === "owner" && (
                <div className="mt-6">
                  <BrandingDemo />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
