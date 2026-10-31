"use client";

import DirectoryUnavailable from "@/components/ember/academies/DirectoryUnavailable";
import EmberFooter from "@/components/ember/EmberFooter";
import EmberNav from "@/components/ember/EmberNav";
import SectionHeading from "@/components/ember/SectionHeading";
import { EMBER_CONTAINER } from "@/components/ember/emberTheme";

// The API couldn't be reached and there is no earlier page to show. (With a
// cached page, ISR keeps serving it instead and this never renders.)
export default function AcademiesError() {
  return (
    <div className="min-h-screen bg-forge-bg font-forge-body text-forge-text">
      <EmberNav />
      <main className={`${EMBER_CONTAINER} pt-16 pb-24 md:pt-24`}>
        <SectionHeading as="h1" title="Explore academies">
          Every school running on Ember, each with its own paths, colors and AI tutor.
        </SectionHeading>
        <div className="mt-12">
          <DirectoryUnavailable />
        </div>
      </main>
      <EmberFooter />
    </div>
  );
}
