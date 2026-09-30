import Navbar from "@/components/academy/Navbar";
import Hero from "@/components/academy/Hero";
import PathsSection from "@/components/academy/PathsSection";
import AcademyFloorMapSection from "@/components/academy/AcademyFloorMapSection";

export default function AcademyPage() {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <PathsSection />
      <AcademyFloorMapSection />
    </main>
  );
}