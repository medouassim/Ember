import Link from "next/link";
import EmberLogo from "./EmberLogo";
import {
  EARLY_ACCESS_HREF,
  EARLY_ACCESS_LABEL,
  EMBER_AMBER,
  EMBER_BORDER,
  EMBER_CONTAINER,
  EMBER_TEXT_FAINT,
  EMBER_TEXT_MUTED,
  FORGE_FOCUS,
  NAV_LINKS,
} from "./emberTheme";

export default function EmberFooter() {
  return (
    <footer className="border-t border-white/10">
      <div className={`${EMBER_CONTAINER} py-12`}>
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
            <p
              className="text-sm leading-relaxed"
              style={{ color: EMBER_TEXT_MUTED }}
            >
              Infrastructure for gamified learning academies.
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-col gap-3">
            <p
              className="text-[10px] font-mono tracking-widest uppercase"
              style={{ color: EMBER_TEXT_FAINT }}
            >
              Platform
            </p>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm transition-colors hover:text-white"
                style={{ color: EMBER_TEXT_MUTED }}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Academies */}
          <div className="flex flex-col gap-3">
            <p
              className="text-[10px] font-mono tracking-widest uppercase"
              style={{ color: EMBER_TEXT_FAINT }}
            >
              Academies
            </p>
            <Link
              href="/academies/cood"
              className="text-sm transition-colors hover:text-white"
              style={{ color: EMBER_TEXT_MUTED }}
            >
              COOD
            </Link>
            <Link
              href={EARLY_ACCESS_HREF}
              className="text-sm transition-colors"
              style={{ color: EMBER_AMBER }}
            >
              {EARLY_ACCESS_LABEL} →
            </Link>
          </div>
        </div>

        <div
          className="mt-10 pt-6 border-t"
          style={{ borderColor: EMBER_BORDER }}
        >
          <span className="text-sm" style={{ color: EMBER_TEXT_FAINT }}>
            © {new Date().getFullYear()} Ember. All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  );
}
