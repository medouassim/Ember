"use client";

import { useRef } from "react";
import Link from "next/link";
import axios from "axios";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import EmberNav from "@/components/ember/EmberNav";
import EmberFooter from "@/components/ember/EmberFooter";
import EmberSparks from "@/components/ember/EmberSparks";
import EmberGrain from "@/components/ember/EmberGrain";
import { useAcademies, type Academy } from "@/lib/hooks/useAcademies";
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
} from "@/components/ember/emberTheme";

// The single-academy case gets a large, elevated treatment instead of
// looking like a mostly-empty grid — same visual language as the
// Premium pricing card (gradient edge, glow, "Featured" badge).
function FeaturedAcademyCard({ academy }: { academy: Academy }) {
  return (
    <div
      className="academy-card relative max-w-2xl mx-auto rounded-2xl border p-10 transition-all duration-300 hover:-translate-y-1"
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
        style={{ background: `radial-gradient(circle, ${EMBER_DEEP}, transparent 70%)` }}
      />

      <div className="relative">
        <div className="flex items-center justify-between mb-5">
          <p
            className="text-[10px] font-mono tracking-widest uppercase"
            style={{ color: EMBER_AMBER }}
          >
            Running on Ember
          </p>
          <span
            className="text-[10px] font-bold tracking-wide uppercase px-2.5 py-1 rounded-full"
            style={{ background: EMBER_GRADIENT, color: "#0D0805" }}
          >
            Featured
          </span>
        </div>

        <h2 className="text-3xl font-bold text-white mb-2">{academy.name}</h2>
        <p className="text-sm mb-8" style={{ color: EMBER_TEXT_MUTED }}>
          A gamified learning academy, powered by Ember.
        </p>

        <div className="flex items-center gap-2 mb-8">
          <span
            className="text-xs font-semibold px-3 py-1.5 rounded-full capitalize"
            style={{ background: "rgba(255,94,26,0.14)", color: EMBER_AMBER }}
          >
            {academy.pathName}
          </span>
          <span
            className="text-xs font-semibold px-3 py-1.5 rounded-full capitalize"
            style={{ border: `1px solid ${EMBER_BORDER_STRONG}`, color: EMBER_TEXT_MUTED }}
          >
            {academy.plan} plan
          </span>
        </div>

        <Link
          href={`/academies/${academy.slug}`}
          className="inline-block text-sm font-bold px-6 py-3 rounded-lg text-black transition-all duration-300 hover:scale-[1.03] shadow-[0_0_20px_2px_rgba(255,94,26,0.3)] hover:shadow-[0_0_40px_8px_rgba(255,94,26,0.5)]"
          style={{ background: EMBER_GRADIENT }}
        >
          Visit academy →
        </Link>
      </div>
    </div>
  );
}

function AcademyCard({ academy }: { academy: Academy }) {
  return (
    <div
      className="academy-card rounded-xl border p-6 transition-all duration-300 hover:-translate-y-1"
      style={{ borderColor: EMBER_BORDER, background: EMBER_SURFACE_DEEP }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = EMBER_BORDER_STRONG;
        e.currentTarget.style.boxShadow = "0 0 30px -6px rgba(255,94,26,0.28)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = EMBER_BORDER;
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <h3 className="text-lg font-semibold text-white mb-2">{academy.name}</h3>
      <span
        className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full capitalize mb-5"
        style={{ background: "rgba(255,94,26,0.14)", color: EMBER_AMBER }}
      >
        {academy.pathName}
      </span>
      <div>
        <Link
          href={`/academies/${academy.slug}`}
          className="text-sm font-semibold transition-colors"
          style={{ color: EMBER_TEXT_MUTED }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "#FFFFFF")}
          onMouseLeave={(e) => (e.currentTarget.style.color = EMBER_TEXT_MUTED)}
        >
          Visit academy →
        </Link>
      </div>
    </div>
  );
}

export default function AcademyDirectoryPage() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { data: academies, isLoading, error } = useAcademies();

  useGSAP(() => {
    const tl = gsap.timeline({ delay: 0.15 });

    tl.fromTo(
      ".directory-atmosphere",
      { opacity: 0 },
      { opacity: 1, duration: 1.2, ease: "power2.out" }
    ).fromTo(
      ".directory-header > *",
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
    );
  }, { scope: sectionRef, dependencies: [academies] });

  useGSAP(() => {
    if (!academies?.length) return;
    gsap.fromTo(
      ".academy-card",
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: "power2.out",
      }
    );
  }, { scope: sectionRef, dependencies: [academies] });

  return (
    <div className="min-h-screen text-white font-sans" style={{ background: EMBER_BG }}>
      <EmberGrain />
      <EmberNav />

      <section ref={sectionRef} className="relative overflow-hidden px-6 pt-24 pb-28">
        <div className="directory-atmosphere absolute inset-0 pointer-events-none">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-175 h-175 rounded-full opacity-20 blur-[140px]"
            style={{ background: `radial-gradient(circle, ${EMBER_DEEP}, transparent 70%)` }}
          />
          <EmberSparks />
        </div>

        <div className="relative max-w-5xl mx-auto">
          <div className="directory-header text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">
              Explore{" "}
              <span
                style={{
                  background: EMBER_GRADIENT,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Academies
              </span>
            </h1>
            <p
              className="text-lg max-w-xl mx-auto leading-relaxed"
              style={{ color: EMBER_TEXT_MUTED }}
            >
              Every school running on Ember, each with its own paths, ranks,
              and identity.
            </p>
          </div>

          {isLoading && (
            <p className="text-center" style={{ color: EMBER_TEXT_MUTED }}>
              Loading academies...
            </p>
          )}

          {/* Inline border colour: globals.css overrides border colour classes */}
          {error && (
            <p
              className="text-sm text-red-400 bg-red-500/10 border rounded-lg px-4 py-3 max-w-md mx-auto text-center"
              style={{ borderColor: "color-mix(in oklab, var(--color-red-500) 20%, transparent)" }}
            >
              {axios.isAxiosError(error)
                ? error.response?.data?.message || "Failed to load academies."
                : "Failed to load academies."}
            </p>
          )}

          {!isLoading && !error && academies?.length === 0 && (
            <p className="text-center" style={{ color: EMBER_TEXT_FAINT }}>
              No academies yet — be the first to build one.
            </p>
          )}

          {!isLoading && !error && academies && academies.length === 1 && (
            <FeaturedAcademyCard academy={academies[0]} />
          )}

          {!isLoading && !error && academies && academies.length > 1 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {academies.map((academy) => (
                <AcademyCard key={academy._id} academy={academy} />
              ))}
            </div>
          )}
        </div>
      </section>

      <EmberFooter />
    </div>
  );
}
