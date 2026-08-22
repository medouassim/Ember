import Link from "next/link";
import { NAV_LINKS, ORANGE } from "./emberTheme";

export default function EmberNav() {
  return (
    <header className="w-full border-b border-white/10">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="text-xl font-bold tracking-tight"
            style={{ color: ORANGE }}
          >
            Ember
          </Link>
        </div>
        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm text-neutral-400 hover:text-white transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <a
          href="/#book"
          className="text-sm font-semibold px-4 py-2 rounded-md text-black transition-opacity hover:opacity-90"
          style={{ backgroundColor: ORANGE }}
        >
          Request Demo
        </a>
      </div>
    </header>
  );
}
