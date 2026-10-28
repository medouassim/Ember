import Link from "next/link";
import EmberLogo from "./EmberLogo";
import EmberNavMenu from "./EmberNavMenu";
import ForgeButton from "./ForgeButton";
import { EARLY_ACCESS_HREF, EARLY_ACCESS_LABEL, FORGE_FOCUS, NAV_LINKS } from "./emberTheme";

type EmberNavProps = {
  // Landing only: the short molten stream from the logo tip toward the hero label.
  stream?: boolean;
};

// Wordmark left, mark alone in the exact centre, links + CTA right.
// Full links from xl; below that the links move into EmberNavMenu, and below md
// the CTA does too (the hero repeats it right underneath anyway).
export default function EmberNav({ stream = false }: EmberNavProps) {
  return (
    <header className="relative z-30 mx-auto w-full max-w-[1280px] px-6 font-forge-body text-forge-text md:px-12">
      {/* minmax(0,1fr) on both sides keeps the centre column truly centred */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-5 py-6">
        <div>
          <Link
            href="/"
            className={`font-forge-display text-[26px] font-extrabold uppercase tracking-[0.08em] text-forge-text transition-colors hover:text-forge-heat-4 ${FORGE_FOCUS}`}
          >
            Ember
          </Link>
        </div>

        <Link href="/" aria-label="Ember home" className={`relative flex flex-col items-center ${FORGE_FOCUS}`}>
          <EmberLogo className="block h-[51px] w-[34px] drop-shadow-[0_0_14px_rgba(255,130,50,0.65)]" />
          {stream && (
            <span
              aria-hidden="true"
              className="forge-stream pointer-events-none absolute left-1/2 top-full -ml-px -mt-0.5 h-14 w-0.5 [--forge-fall:56px]"
            >
              <span className="forge-drop" />
              <span className="forge-drop" style={{ animationDelay: "0.6s" }} />
              <span className="forge-drop" style={{ animationDelay: "1.2s" }} />
            </span>
          )}
        </Link>

        <nav aria-label="Main" className="flex items-center justify-end gap-3 text-[15px] xl:gap-7">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`hidden text-forge-muted transition-colors hover:text-forge-heat-4 xl:inline ${FORGE_FOCUS}`}
            >
              {link.label}
            </Link>
          ))}
          <div className="hidden md:flex">
            <ForgeButton href={EARLY_ACCESS_HREF} variant="secondary" size="md">
              {EARLY_ACCESS_LABEL}
            </ForgeButton>
          </div>
          <EmberNavMenu />
        </nav>
      </div>
    </header>
  );
}
