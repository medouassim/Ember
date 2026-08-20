import Hero from "@/components/academy/Hero";
import PathsSection from "@/components/academy/PathsSection";
import FloorMap from "@/components/academy/FloorMap";

export default function AcademyPage() {
  return (
    <main className="min-h-screen bg-[#0D0D0D]">
      <Hero />
      <PathsSection />
      <FloorMap />
    </main>
  );
}