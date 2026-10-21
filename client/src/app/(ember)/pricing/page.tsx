"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import EmberNav from "../components/landing/EmberNav";
import EmberFooter from "../components/landing/EmberFooter";
import EmberSparks from "../components/landing/EmberSparks";
import EmberGrain from "../components/landing/EmberGrain";
import {
  EMBER_AMBER,
  EMBER_BG,
  EMBER_BORDER,
  EMBER_BORDER_STRONG,
  EMBER_DEEP,
  EMBER_GRADIENT,
  EMBER_SURFACE,
  EMBER_SURFACE_DEEP,
  EMBER_TEXT_FAINT,
  EMBER_TEXT_MUTED,
} from "../components/landing/emberTheme";

const FREE_FEATURES = [
  "One academy",
  "All learning paths",
  "AI tutor",
  "Basic leaderboard",
];

const PREMIUM_FEATURES = [
  "Unlimited students",
  "Priority AI tutor access",
  "Custom academy branding",
];

function Check({ color }: { color: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="3"
      className="shrink-0 mt-0.5"
    >
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

export default function PricingPage() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const tl = gsap.timeline({ delay: 0.15 });

    tl.fromTo(
      ".pricing-atmosphere",
      { opacity: 0 },
      { opacity: 1, duration: 1.2, ease: "power2.out" }
    )
      .fromTo(
        ".pricing-header > *",
        { opacity: 0, y: 20, filter: "blur(6px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.7,
          stagger: 0.12,
          ease: "power2.out",
        },
        "-=0.8"
      )
      .fromTo(
        ".pricing-card",
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.15,
          ease: "power2.out",
        },
        "-=0.35"
      );
  }, { scope: sectionRef });

  return (
    <div
      className="min-h-screen text-white font-sans"
      style={{ background: EMBER_BG }}
    >
      <EmberGrain />
      <EmberNav />

      <section
        ref={sectionRef}
        className="relative overflow-hidden px-6 pt-24 pb-28"
      >
        <div className="pricing-atmosphere absolute inset-0 pointer-events-none">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-175 h-175 rounded-full opacity-20 blur-[140px]"
            style={{
              background: `radial-gradient(circle, ${EMBER_DEEP}, transparent 70%)`,
            }}
          />
          <EmberSparks />
        </div>

        <div className="relative max-w-5xl mx-auto">
          <div className="pricing-header text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">
              Start free.{" "}
              <span
                style={{
                  background: EMBER_GRADIENT,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Grow when you&apos;re ready.
              </span>
            </h1>
            <p
              className="text-lg max-w-xl mx-auto leading-relaxed"
              style={{ color: EMBER_TEXT_MUTED }}
            >
              Run a full academy on Ember for free. Reach out when you need more
              room, more students, and a look that&apos;s entirely your own.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 items-start">
            {/* Free */}
            <div
              className="pricing-card group rounded-3xl border p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              style={{
                borderColor: EMBER_BORDER,
                background: EMBER_SURFACE_DEEP,
              }}
            >
              <p
                className="text-[10px] font-mono tracking-widest uppercase mb-3"
                style={{ color: EMBER_TEXT_FAINT }}
              >
                Free
              </p>
              <p className="text-4xl font-bold text-white mb-1">$0</p>
              <p className="text-sm mb-8" style={{ color: EMBER_TEXT_MUTED }}>
                Everything you need to open your doors.
              </p>

              <ul className="space-y-3 mb-8">
                {FREE_FEATURES.map((f) => (
                  <li key={f} className="flex gap-3 text-sm text-neutral-300">
                    <Check color={EMBER_TEXT_MUTED} />
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href="/#book"
                className="block text-center text-sm font-semibold px-6 py-3 rounded-lg border transition-all duration-300 hover:bg-white/5"
                style={{ borderColor: EMBER_BORDER_STRONG, color: "#C9BDAE" }}
              >
                Get started
              </Link>
            </div>

            {/* Premium — elevated */}
            <div
              className="pricing-card group relative rounded-3xl border p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              style={{
                borderColor: EMBER_BORDER_STRONG,
                background: `linear-gradient(160deg, ${EMBER_SURFACE}, ${EMBER_BG})`,
                boxShadow: "0 0 50px -12px rgba(255,94,26,0.4)",
              }}
            >
              <div
                className="absolute inset-x-0 top-0 h-px rounded-t-2xl"
                style={{ background: EMBER_GRADIENT }}
              />
              <div
                className="absolute -top-24 -right-16 w-64 h-64 rounded-full opacity-25 blur-3xl pointer-events-none"
                style={{
                  background: `radial-gradient(circle, ${EMBER_DEEP}, transparent 70%)`,
                }}
              />

              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <p
                    className="text-[10px] font-mono tracking-widest uppercase"
                    style={{ color: EMBER_AMBER }}
                  >
                    Premium
                  </p>
                  <span
                    className="text-[10px] font-bold tracking-wide uppercase px-2.5 py-1 rounded-full"
                    style={{ background: EMBER_GRADIENT, color: "#0D0805" }}
                  >
                    Recommended
                  </span>
                </div>

                <p className="text-2xl font-bold text-white mb-1">
                  Custom pricing
                </p>
                <p className="text-sm mb-8" style={{ color: EMBER_TEXT_MUTED }}>
                  Tell us about your academy — we&apos;ll shape a plan around it.
                </p>

                <p
                  className="text-xs font-semibold mb-3"
                  style={{ color: EMBER_TEXT_MUTED }}
                >
                  Everything in Free, plus:
                </p>
                <ul className="space-y-3 mb-8">
                  {PREMIUM_FEATURES.map((f) => (
                    <li key={f} className="flex gap-3 text-sm text-neutral-200">
                      <Check color={EMBER_AMBER} />
                      {f}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/#book"
                  className="block text-center text-sm font-bold px-6 py-3 rounded-lg text-black transition-all duration-300 hover:scale-[1.03] shadow-[0_0_20px_2px_rgba(255,94,26,0.3)] hover:shadow-[0_0_40px_8px_rgba(255,94,26,0.5)]"
                  style={{ background: EMBER_GRADIENT }}
                >
                  Get in touch
                </Link>
              </div>
            </div>
          </div>

          <p
            className="text-center text-sm mt-12"
            style={{ color: EMBER_TEXT_FAINT }}
          >
            Not sure which fits?{" "}
            <Link
              href="/#book"
              className="transition-colors hover:text-white"
              style={{ color: EMBER_AMBER }}
            >
              Talk to us
            </Link>{" "}
            and we&apos;ll help you pick.
          </p>
        </div>
      </section>

      <EmberFooter />
    </div>
  );
}
