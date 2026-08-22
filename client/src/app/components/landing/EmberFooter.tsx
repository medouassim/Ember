import Link from "next/link";
import {
  EMBER_AMBER,
  EMBER_BORDER,
  EMBER_GRADIENT,
  EMBER_TEXT_FAINT,
  EMBER_TEXT_MUTED,
  NAV_LINKS,
  ORANGE,
} from "./emberTheme";

export default function EmberFooter() {
  return (
    <footer className="border-t border-white/10">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-10">
          {/* Brand */}
          <div className="max-w-xs">
            <div className="flex items-center gap-2 mb-3">
              <span
                className="w-2 h-2 rounded-full"
                style={{
                  background: EMBER_GRADIENT,
                  boxShadow: `0 0 8px 1px rgba(255,193,69,0.5)`,
                }}
              />
              <Link
                href="/"
                className="text-lg font-bold tracking-tight"
                style={{ color: ORANGE }}
              >
                Ember
              </Link>
            </div>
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
            <a
              href="/#book"
              className="text-sm transition-colors"
              style={{ color: EMBER_AMBER }}
            >
              Start your own →
            </a>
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
