"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import ForgeButton from "./ForgeButton";
import { EARLY_ACCESS_HREF, EARLY_ACCESS_LABEL, FORGE_FOCUS, NAV_LINKS } from "./emberTheme";

// Disclosure for the nav links below xl. Closes on Escape (focus returns to
// the toggle), on a click outside, and when a link is followed.
export default function EmberNavMenu() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="xl:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className={`grid h-11 w-11 place-items-center border border-forge-line-3 text-forge-text transition-colors hover:border-forge-heat-2 hover:text-forge-heat-4 ${FORGE_FOCUS}`}
      >
        {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute inset-x-6 top-full z-40 border border-forge-line bg-forge-surface p-2 shadow-[0_24px_48px_rgba(0,0,0,0.6)] md:inset-x-12"
      >
        <ul className="flex flex-col">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className={`flex min-h-11 items-center px-4 text-base text-forge-muted transition-colors hover:text-forge-heat-4 ${FORGE_FOCUS}`}
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li className="mt-2 md:hidden">
            <ForgeButton href={EARLY_ACCESS_HREF} variant="secondary" size="md" className="w-full justify-center">
              {EARLY_ACCESS_LABEL}
            </ForgeButton>
          </li>
        </ul>
      </div>
    </div>
  );
}
