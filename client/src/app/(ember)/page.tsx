import TempLanding from "@/components/ember/TempLanding";
import { EMBER_BG } from "@/components/ember/emberTheme";

export default function Home() {
  return (
    <main className="min-h-screen" style={{ background: EMBER_BG }}>
      <TempLanding />
    </main>
  );
}
