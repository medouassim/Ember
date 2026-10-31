import { notFound } from "next/navigation";
import Navbar from "@/components/academy/Navbar";
import Hero from "@/components/academy/Hero";
import PathsSection from "@/components/academy/PathsSection";
import AcademyFloorMapSection from "@/components/academy/AcademyFloorMapSection";
import HeroBackground from "@/components/academy/backgrounds/HeroBackground";
import { findReadyPreset } from "@/components/academy/backgrounds/registry";
import HeroIcons from "@/components/academy/icons/HeroIcons";
import { getAcademy } from "@/lib/getAcademy";
import { safeTheme } from "@/lib/academyLanding";

export default async function AcademyPage({
  params,
}: {
  params: Promise<{ academySlug: string }>;
}) {
  const { academySlug } = await params;
  // Shared with the layout's fetch (cache()); the layout has already 404'd a missing academy.
  const academy = await getAcademy(academySlug);
  if (!academy) notFound();

  // The background and icons are rendered here, on the server, so the page
  // never ships the preset registry or the icon allowlist to the browser.
  const theme = safeTheme(academy.theme);
  const identity = { name: academy.name, slug: academy.slug };
  const preset =
    academy.heroBackground?.kind === "preset" ? findReadyPreset(academy.heroBackground.presetId) : undefined;

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <Hero
        background={<HeroBackground background={academy.heroBackground} theme={theme} academy={identity} />}
        icons={<HeroIcons names={academy.heroIcons?.names} theme={theme} />}
        statsCard={preset?.statsCard ?? "card"}
      />
      <PathsSection />
      <AcademyFloorMapSection />
    </main>
  );
}
