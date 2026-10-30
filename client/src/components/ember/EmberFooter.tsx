import Link from "next/link";
import EmberLogo from "./EmberLogo";
import {
  EARLY_ACCESS_HREF,
  EARLY_ACCESS_LABEL,
  EMBER_CONTAINER,
  FORGE_FOCUS,
  NAV_LINKS,
} from "./emberTheme";

const LINK_CLASS = `self-start text-sm text-forge-muted transition-colors hover:text-forge-heat-4 ${FORGE_FOCUS}`;
const LABEL_CLASS = "text-[13px] font-semibold text-forge-text";

// Shared by /, /pricing and /academies. Its rules sit inside the shared
// container, like the landing sections' dividers.
export default function EmberFooter() {
  return (
    <footer className={EMBER_CONTAINER}>
      <div className="border-t border-forge-line py-12">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-10">
          {/* Brand */}
          <div className="max-w-xs">
            <Link
              href="/"
              className={`inline-flex items-center gap-2.5 mb-3 ${FORGE_FOCUS}`}
            >
              <EmberLogo className="h-7 w-[19px] drop-shadow-[0_0_8px_rgba(255,130,50,0.5)]" />
              <span className="font-forge-display text-xl font-extrabold uppercase tracking-[0.08em] text-forge-text">
                Ember
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-forge-muted">
              Infrastructure for gamified learning academies.
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-col gap-3">
            <p className={LABEL_CLASS}>Platform</p>
            {NAV_LINKS.map((link) => (
              <Link key={link.label} href={link.href} className={LINK_CLASS}>
                {link.label}
              </Link>
            ))}
          </div>

          {/* Academies */}
          <div className="flex flex-col gap-3">
            <p className={LABEL_CLASS}>Academies</p>
            <Link href="/academies/cood" className={LINK_CLASS}>
              COOD
            </Link>
            <Link
              href={EARLY_ACCESS_HREF}
              className={`self-start text-sm text-forge-heat-3 transition-colors hover:text-forge-heat-4 ${FORGE_FOCUS}`}
            >
              {EARLY_ACCESS_LABEL} →
            </Link>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-forge-line">
          <span className="text-sm text-forge-quiet">
            © {new Date().getFullYear()} Ember. All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  );
}
