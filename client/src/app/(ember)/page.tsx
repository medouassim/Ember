import EmberFooter from "@/components/ember/EmberFooter";
import EmberNav from "@/components/ember/EmberNav";
import TempLanding from "@/components/ember/TempLanding";
import ForgeSection from "@/components/ember/forge/ForgeSection";
import ForgeHero from "@/components/ember/hero/ForgeHero";

export default function Home() {
  return (
    <div className="min-h-screen bg-forge-bg font-forge-body text-forge-text">
      <EmberNav />
      <main>
        <ForgeHero />
        <ForgeSection />
        <TempLanding />
      </main>
      <EmberFooter />
    </div>
  );
}
