"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import InquiryForm from "./InquiryForm";
import {
  ORANGE,
  EMBER_DEEP,
  EMBER_AMBER,
  EMBER_GRADIENT,
  EMBER_BG,
  EMBER_SURFACE,
  EMBER_SURFACE_DEEP,
  EMBER_BORDER,
  EMBER_BORDER_STRONG,
} from "./emberTheme";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HOW_IT_WORKS = [
  {
    n: "01",
    title: "Ember",
    desc: "The platform. A marketing site and an academy directory — explore what's built here.",
  },
  {
    n: "02",
    title: "Academy Directory",
    desc: "A browsable list of academies running on Ember, each with its own identity and paths.",
  },
  {
    n: "03",
    title: "An Academy",
    desc: "A full gamified learning experience — paths, floors, XP and ranks, an AI tutor, a Pomodoro timer.",
  },
  {
    n: "04",
    title: "Instructors",
    desc: "Real educators create lessons and checkpoints inside their academy — no code required.",
  },
];

const FEATURES = [
  {
    title: "Instructor dashboard",
    desc: "Create, edit, and manage lessons and checkpoints. No code required, just content.",
  },
  {
    title: "Gamified student experience",
    desc: "Visual roadmap, XP, ranks, an AI tutor, a Pomodoro timer — built in from day one.",
  },
  {
    title: "Academy-scoped leaderboard",
    desc: "Rankings scoped to each academy — students compete within their own school.",
  },
  {
    title: "Your own branding",
    desc: "Each academy runs with its own colors and identity, set from the academy's settings.",
  },
];

function HowItWorks() {
  const sectionRef = useRef<HTMLDivElement>(null);

  // fromTo throughout — see the note in Features(); a missed ScrollTrigger
  // must never leave the section invisible.
  useGSAP(() => {
    const trigger = { trigger: sectionRef.current, start: "top 85%" };

    gsap.fromTo(
      ".how-header > *",
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: trigger,
      }
    );

    // The connecting line draws itself left-to-right, so the steps read as
    // one continuous flow rather than four separate columns.
    gsap.fromTo(
      ".how-line",
      { scaleX: 0 },
      {
        scaleX: 1,
        transformOrigin: "left center",
        duration: 1.4,
        ease: "power2.out",
        scrollTrigger: trigger,
      }
    );

    gsap.fromTo(
      ".how-item",
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.15,
        ease: "power2.out",
        scrollTrigger: trigger,
      }
    );

    gsap.fromTo(
      ".how-node",
      { scale: 0 },
      {
        scale: 1,
        duration: 0.45,
        stagger: 0.15,
        ease: "back.out(2)",
        scrollTrigger: trigger,
      }
    );
  }, { scope: sectionRef });

  return (
    <section
      id="platform"
      ref={sectionRef}
      className="max-w-6xl mx-auto px-6 py-20 border-t border-white/10 scroll-mt-8"
    >
      <div className="how-header">
        <h2 className="text-2xl md:text-3xl font-bold mb-2">How it works</h2>
        <p className="text-neutral-400 mb-16 max-w-xl">
          From platform to classroom — the path every academy on Ember takes.
        </p>
      </div>

      <div className="relative">
        {/* Rail connecting every node — desktop only; the mobile stack reads
            fine without it. Sits at the node's vertical centre (20px). */}
        <div
          className="how-line hidden md:block absolute left-[12.5%] right-[12.5%] top-5 h-px pointer-events-none"
          style={{
            background: `linear-gradient(90deg, ${EMBER_DEEP}, ${EMBER_AMBER} 55%, ${EMBER_BORDER})`,
            opacity: 0.55,
          }}
        />

        <div className="grid md:grid-cols-4 gap-10 md:gap-8">
          {HOW_IT_WORKS.map((step, i) => (
            <div key={step.n} className="how-item relative flex flex-col">
              <div
                className="how-node relative z-10 w-10 h-10 rounded-full flex items-center justify-center mb-5 shrink-0"
                style={{
                  background: i === 0 ? EMBER_GRADIENT : EMBER_SURFACE,
                  border: `1px solid ${i === 0 ? "transparent" : EMBER_BORDER_STRONG}`,
                  boxShadow:
                    i === 0 ? "0 0 20px 2px rgba(255,94,26,0.35)" : "none",
                }}
              >
                <span
                  className="text-xs font-mono font-bold"
                  style={{ color: i === 0 ? "#0D0805" : ORANGE }}
                >
                  {step.n}
                </span>
              </div>

              <h3 className="font-semibold text-white mb-2">{step.title}</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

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
    <section
      id="features"
      ref={sectionRef}
      className="max-w-6xl mx-auto px-6 py-20 border-t border-white/10 scroll-mt-8"
    >
      <div className="features-header">
        <h2 className="text-2xl md:text-3xl font-bold mb-2">
          Built for real academies
        </h2>
        <p className="text-neutral-400 mb-12 max-w-xl">
          Everything a school needs to run a gamified learning experience,
          without building the platform themselves.
        </p>
      </div>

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
    </section>
  );
}

function ProofStrip() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-16 border-t border-white/10">
      <div className="border border-white/10 rounded-lg p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <p className="text-xs tracking-widest uppercase text-neutral-500 mb-2">
            Running on Ember
          </p>
          <h3 className="text-xl font-semibold">COOD</h3>
          <p className="text-sm text-neutral-400 mt-1">
            A gamified coding academy — six paths, floors that unlock in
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
    </section>
  );
}

function CTA() {
  return (
    <section
      id="book"
      className="max-w-6xl mx-auto px-6 py-20 border-t border-white/10 text-center scroll-mt-8"
    >
      <h2 className="text-2xl md:text-3xl font-bold mb-4">
        Ready to build your academy?
      </h2>
      <p className="text-neutral-400 mb-8 max-w-xl mx-auto">
        Set up your paths, invite your instructors, and start teaching —
        all inside your own space on Ember.
      </p>
      <InquiryForm />
    </section>
  );
}

// The landing sections below the forge hero (nav, hero and footer are composed
// by app/(ember)/page.tsx). Still client-side for the GSAP scroll reveals.
export default function EmberLanding() {
  return (
    <div className="relative text-white">
      <HowItWorks />
      <Features />
      <ProofStrip />
      <CTA />
    </div>
  );
}