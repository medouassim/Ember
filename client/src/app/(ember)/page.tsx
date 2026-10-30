import EmberFooter from "@/components/ember/EmberFooter";
import EmberNav from "@/components/ember/EmberNav";
import ForgeSection from "@/components/ember/forge/ForgeSection";
import ForgeHero from "@/components/ember/hero/ForgeHero";
import RequestSection from "@/components/ember/request/RequestSection";
import RolesSection from "@/components/ember/roles/RolesSection";

export default function Home() {
  return (
    <div className="min-h-screen bg-forge-bg font-forge-body text-forge-text">
      <EmberNav />
      <main>
        <ForgeHero />
        <ForgeSection />
        <RolesSection />
        <RequestSection />
      </main>
      <EmberFooter />
    </div>
  );
}
