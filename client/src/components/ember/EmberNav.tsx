import Link from "next/link";
import { EMBER_BG, EMBER_BORDER, EMBER_GRADIENT, NAV_LINKS, ORANGE } from "./emberTheme";

export default function EmberNav() {
  return (
    <header className="sticky top-0 z-40 w-full border-b backdrop-blur-xl" style={{ borderColor: EMBER_BORDER, background: `${EMBER_BG}e6` }}>
      <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-bold tracking-tight"
            style={{ color: ORANGE }}
          >
            <span className="grid h-7 w-7 place-items-center rounded-lg text-xs font-black text-black" style={{ background: EMBER_GRADIENT }}>E</span>
            Ember
          </Link>
        </div>
        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm transition-colors hover:text-white"
              style={{ color: "#9C9186" }}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/#book"
          className="text-sm font-semibold px-4 py-2 rounded-lg text-black transition-all hover:-translate-y-0.5 hover:opacity-90"
          style={{ background: EMBER_GRADIENT }}
        >
          Request Demo
        </Link>
      </div>
    </header>
  );
}
