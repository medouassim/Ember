import type { Metadata } from "next";
import AcademyCard, { type PublicAcademy } from "@/components/ember/academies/AcademyCard";
import EmberFooter from "@/components/ember/EmberFooter";
import EmberNav from "@/components/ember/EmberNav";
import SectionHeading from "@/components/ember/SectionHeading";
import { EMBER_CONTAINER } from "@/components/ember/emberTheme";

export const metadata: Metadata = { title: "Academies" };

// Fetched on every request, so a newly opened academy shows up straight away.
async function getAcademies(): Promise<PublicAcademy[] | null> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/academies`, { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()).data;
  } catch {
    return null;
  }
}

export default async function AcademyDirectoryPage() {
  const academies = await getAcademies();

  return (
    <div className="min-h-screen bg-forge-bg font-forge-body text-forge-text">
      <EmberNav />
      <main className={`${EMBER_CONTAINER} pt-16 pb-24 md:pt-24`}>
        <SectionHeading as="h1" title="Explore academies">
          Every school running on Ember, each with its own paths, colors and AI tutor.
        </SectionHeading>

        <div className="mt-12">
          {academies === null ? (
            // Inline border colour: globals.css overrides border colour classes
            <p
              role="alert"
              className="mx-auto max-w-md rounded-lg border bg-red-500/10 px-4 py-3 text-center text-sm text-red-400"
              style={{ borderColor: "color-mix(in oklab, var(--color-red-500) 20%, transparent)" }}
            >
              Couldn&apos;t load the academies. Try again in a moment.
            </p>
          ) : academies.length === 0 ? (
            <p className="text-center text-[15px] text-forge-muted">No academies yet.</p>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {academies.map((academy) => (
                <li key={academy.slug}>
                  <AcademyCard academy={academy} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <EmberFooter />
    </div>
  );
}
