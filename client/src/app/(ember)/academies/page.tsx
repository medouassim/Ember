import type { Metadata } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import AcademyCard, { type PublicAcademy } from "@/components/ember/academies/AcademyCard";
import DirectoryUnavailable from "@/components/ember/academies/DirectoryUnavailable";
import EmberFooter from "@/components/ember/EmberFooter";
import EmberNav from "@/components/ember/EmberNav";
import SectionHeading from "@/components/ember/SectionHeading";
import { EMBER_CONTAINER } from "@/components/ember/emberTheme";

export const metadata: Metadata = { title: "Academies" };

// Static, regenerated at most once every 60 seconds (ISR): visits get the
// cached page and don't wait on the API; a new academy shows up within a
// minute.
export const revalidate = 60;

// If the API can't be reached:
// - during `next build` there is no earlier page, so the page is built with a
//   calm note (null) and regenerated within a minute;
// - at runtime it throws: ISR keeps serving the last good page and retries on
//   the next request, and error.tsx shows the same note if nothing is cached.
async function getAcademies(): Promise<PublicAcademy[] | null> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/academies`, { next: { revalidate } });
    if (!res.ok) throw new Error(`GET /academies answered ${res.status}`);
    return (await res.json()).data;
  } catch (error) {
    if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) return null;
    throw error;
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
            <DirectoryUnavailable />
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
