import TempLanding from "./components/landing/TempLanding";
import { EMBER_BG } from "./components/landing/emberTheme";

export default function Home() {
  return (
    <main className="min-h-screen" style={{ background: EMBER_BG }}>
      <TempLanding />
    </main>
  );
}
