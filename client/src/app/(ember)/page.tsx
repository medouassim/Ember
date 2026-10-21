import EmberFooter from "@/components/ember/EmberFooter";
import EmberNav from "@/components/ember/EmberNav";
import TempLanding from "@/components/ember/TempLanding";
import ForgeHero from "@/components/ember/hero/ForgeHero";

export default function Home() {
  return (
    <div className="min-h-screen bg-forge-bg font-forge-body text-forge-text">
      <EmberNav stream />
      <main>
        <ForgeHero />
        <TempLanding />
      </main>
      <EmberFooter />
    </div>
  );
}
