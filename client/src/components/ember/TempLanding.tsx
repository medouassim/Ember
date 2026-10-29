"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import InquiryForm from "./InquiryForm";
import SectionHeading from "./SectionHeading";
import {
  EMBER_DEEP,
  EMBER_AMBER,
  EMBER_GRADIENT,
  EMBER_BG,
  EMBER_SURFACE,
  EMBER_SURFACE_DEEP,
  EMBER_BORDER,
  EMBER_BORDER_STRONG,
  EMBER_CONTAINER,
} from "./emberTheme";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FEATURES = [
  {
    title: "Instructor dashboard",
    desc: "Create, edit, and manage lessons and checkpoints. No code required, just content.",
  },
  {
    title: "Gamified student experience",
    desc: "Visual roadmap, XP, ranks, an AI tutor, a Pomodoro timer, built in from day one.",
  },
  {
    title: "Academy-scoped leaderboard",
    desc: "Rankings scoped to each academy: students compete within their own school.",
  },
  {
    title: "Your own branding",
    desc: "Each academy runs with its own colors and identity, set from the academy's settings.",
  },
];

function Features() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [featured, ...supporting] = FEATURES;

  // fromTo (not from) so an element can never be stranded at the start state
  // if its ScrollTrigger misses — an invisible section is far worse than an
  // unanimated one.
  useGSAP(() => {
    gsap.fromTo(
      ".features-header > *",
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
        },
      }
    );

    gsap.fromTo(
      ".feature-card",
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
        },
      }
    );
  }, { scope: sectionRef });

  return (
    <section id="features" ref={sectionRef} className={`${EMBER_CONTAINER} scroll-mt-8`}>
      <div className="border-t border-forge-line py-20">
        <SectionHeading className="features-header mb-12" title="Built for real academies">
          Everything a school needs to run a gamified learning experience, without
          building the platform themselves.
        </SectionHeading>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Featured — full width, warmer surface and a lit top edge */}
          <div
            className="feature-card group md:col-span-3 relative overflow-hidden rounded-xl border p-8 transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-1"
            style={{
              borderColor: EMBER_BORDER_STRONG,
              background: `linear-gradient(160deg, ${EMBER_SURFACE}, ${EMBER_BG})`,
            }}
          >
            <div
              className="absolute inset-x-0 top-0 h-px"
              style={{ background: EMBER_GRADIENT }}
            />
            <div
              className="absolute -top-20 -right-16 w-64 h-64 rounded-full opacity-20 blur-3xl pointer-events-none transition-opacity duration-300 group-hover:opacity-35"
              style={{ background: `radial-gradient(circle, ${EMBER_DEEP}, transparent 70%)` }}
            />
            <div className="relative max-w-xl">
              <span
                className="text-[10px] font-mono tracking-widest uppercase"
                style={{ color: EMBER_AMBER }}
              >
                Core
              </span>
              <h3 className="text-xl font-semibold text-white mt-2 mb-2">
                {featured.title}
              </h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                {featured.desc}
              </p>
            </div>
          </div>

          {/* Supporting */}
          {supporting.map((f) => (
            <div
              key={f.title}
              className="feature-card rounded-xl border p-6 transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-1"
              style={{
                borderColor: EMBER_BORDER,
                background: EMBER_SURFACE_DEEP,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = EMBER_BORDER_STRONG;
                e.currentTarget.style.boxShadow =
                  "0 0 30px -6px rgba(255,94,26,0.28)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = EMBER_BORDER;
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <h3 className="font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProofStrip() {
  return (
    <section className={EMBER_CONTAINER}>
      <div className="border-t border-forge-line py-16">
        <div className="border border-white/10 rounded-lg p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="text-xs tracking-widest uppercase text-neutral-500 mb-2">
              Running on Ember
            </p>
            <h3 className="text-xl font-semibold">COOD</h3>
            <p className="text-sm text-neutral-400 mt-1">
              A gamified coding academy: six paths, floors that unlock in
              order, an AI tutor.
            </p>
          </div>
          <Link
            href="/academies/cood"
            className="text-sm font-semibold px-5 py-2.5 rounded-md border border-white/15 text-white hover:bg-white/5 transition-colors self-start md:self-auto"
          >
            View academy →
          </Link>
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section id="book" className={`${EMBER_CONTAINER} scroll-mt-8`}>
      <div className="border-t border-forge-line py-20 text-center">
        <SectionHeading className="mb-8" title="Ready to build your academy?">
          Set up your paths, invite your instructors, and start teaching, all
          inside your own space on Ember.
        </SectionHeading>
        <InquiryForm />
      </div>
    </section>
  );
}

// The landing sections below the forge "How it works" section (nav, hero, that
// section and the footer are composed by app/(ember)/page.tsx). Still
// client-side for the GSAP scroll reveals.
export default function EmberLanding() {
  return (
    <div className="relative text-white">
      <Features />
      <ProofStrip />
      <CTA />
    </div>
  );
}