import Link from "next/link";
import { academyInitial } from "@/lib/academyInitial";
import { FORGE_FOCUS } from "../emberTheme";
import { glowColor, markColors } from "./academyColors";

// One academy in the /academies directory, from the public GET /academies.
export type PublicAcademy = {
  name: string;
  slug: string;
  pathName: string;
  tagline?: { prefix: string; highlight: string; suffix: string };
  theme: { primaryColor?: string; secondaryColor?: string };
};

// The whole card is the link. Its border and glow take the academy's own
// colour on hover and keyboard focus (forge.css, .forge-academy-card), through
// --academy-color set here on the card only: nothing is written to <html> or
// to the academy theme variables. On touch screens the initial mark carries
// the colour.
export default function AcademyCard({ academy }: { academy: PublicAcademy }) {
  const { primaryColor, secondaryColor } = academy.theme;
  const mark = markColors(primaryColor, secondaryColor);
  const tagline = academy.tagline
    ? [academy.tagline.prefix, academy.tagline.highlight, academy.tagline.suffix].filter(Boolean).join(" ")
    : "";

  return (
    <Link
      href={`/academies/${academy.slug}`}
      className={`forge-academy-card flex h-full flex-col bg-forge-panel p-6 ${FORGE_FOCUS}`}
      style={{ "--academy-color": glowColor(primaryColor) } as React.CSSProperties}
    >
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className="grid size-12 shrink-0 place-items-center text-[22px] font-bold"
          style={{ background: mark.background, color: mark.color }}
        >
          {academyInitial(academy.name)}
        </span>
        <div className="min-w-0">
          <h2 className="truncate text-xl font-semibold leading-snug text-forge-text">{academy.name}</h2>
          {academy.pathName && <p className="text-[13px] leading-5 text-forge-muted capitalize">{academy.pathName}</p>}
        </div>
      </div>
      {tagline && <p className="mt-4 text-[15px] leading-[1.6] text-forge-muted">{tagline}</p>}
      <span className="mt-auto pt-6 text-sm font-semibold text-forge-text">
        Visit academy <span aria-hidden="true">→</span>
      </span>
    </Link>
  );
}
