import type { Metadata } from "next";
import { Big_Shoulders, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./forge.css";

// Ember-side routes only (landing, pricing, directory, admin). Fonts and
// forge tokens loaded here never reach academy pages, which sit outside this group.
// next/font has no metrics for Big Shoulders, so it can't size-match a
// fallback; use the condensed face the reference falls back to instead.
const display = Big_Shoulders({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--forge-font-display",
  display: "swap",
  fallback: ["Arial Narrow", "sans-serif-condensed", "sans-serif"],
  adjustFontFallback: false,
});

const body = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--forge-font-body",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--forge-font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Ember: the forge for learning academies",
    template: "%s · Ember",
  },
  description:
    "Ember runs gamified learning academies: lessons, server-graded checkpoints, floors that unlock in order, XP and ranks, and a per-academy AI tutor.",
  icons: {
    icon: [{ url: "/ember/icon.svg", type: "image/svg+xml" }],
    apple: "/ember/apple-icon.png",
  },
};

export default function EmberLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`ember-forge ${display.variable} ${body.variable} ${mono.variable}`}>
      {children}
    </div>
  );
}
