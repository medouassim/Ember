"use client";

import { useRef } from "react";
import Link from "next/link";
import React from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import EmberSparks from "./EmberSparks";
import InquiryForm from "./InquiryForm";
import EmberNav from "./EmberNav";
import EmberFooter from "./EmberFooter";
import EmberGrain from "./EmberGrain";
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
import BackgroundIcons from "./BackgoundIcons";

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
    title: "Flexible plans",
    desc: "Free and premium tiers per academy. Start free, and talk to us when you need more.",
  },
];

// A small "live" snapshot of what a student sees inside an academy — gives the
// hero's right side something concrete instead of bare atmosphere.
function HeroPreviewCard() {
  return (
    <div className="hero-card relative mx-auto w-full max-w-sm lg:mx-0 lg:ml-auto">
      {/* Warm bloom sitting under the card */}
      <div
        className="absolute -inset-6 rounded-3xl opacity-30 blur-3xl pointer-events-none"
        style={{ background: `radial-gradient(circle, ${EMBER_DEEP}, transparent 70%)` }}
      />

      <div
        className="relative rounded-xl border overflow-hidden"
        style={{
          borderColor: "#3A2E22",
          background: "#12100D",
          boxShadow: "0 24px 60px -20px rgba(0,0,0,0.9)",
        }}
      >
        {/* Chrome bar */}
        <div
          className="flex items-center gap-2 px-4 py-3 border-b"
          style={{ borderColor: "#2E2620", background: "#171310" }}
        >
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#4A3F33" }} />
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#4A3F33" }} />
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: EMBER_DEEP }} />
          <span className="ml-auto text-[10px] font-mono tracking-widest uppercase text-[#6B6259]">
            live
          </span>
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between mb-5">
            <div>
              <p className="text-[10px] font-mono tracking-widest uppercase text-[#6B6259] mb-1">
                Rank
              </p>
              <p
                className="text-2xl font-bold"
                style={{
                  background: EMBER_GRADIENT,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Debugger
              </p>
            </div>
            <span
              className="text-xs font-bold font-mono px-2.5 py-1 rounded-md"
              style={{ background: "rgba(255,94,26,0.14)", color: EMBER_AMBER }}
            >
              +50 XP
            </span>
          </div>

          <div className="mb-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-[#9C9186] font-mono">
                Floor 3 · Frontend
              </span>
              <span className="text-xs font-mono text-[#6B6259]">68%</span>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "#2E2620" }}>
              <div
                className="hero-card-bar h-full rounded-full"
                style={{ width: "68%", background: EMBER_GRADIENT }}
              />
            </div>
          </div>

          <div
            className="flex gap-2.5 rounded-lg p-3 border"
            style={{ borderColor: "#2E2620", background: "#171310" }}
          >
            <span className="text-sm leading-none mt-0.5" style={{ color: EMBER_AMBER }}>
              ✦
            </span>
            <p className="text-xs text-[#9C9186] leading-relaxed">
              <span className="text-[#C9BDAE] font-semibold">Jimmy</span> — that
              loop finally clicked. Ready for the next floor?
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Hero() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const atmosphereRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const tl = gsap.timeline({ delay: 0.2 });

    // 1. Ember atmosphere (glow + sparks) fades and rises in first
    tl.fromTo(
      atmosphereRef.current,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 1.4, ease: "power2.out" }
    )

      // 2. Headline — plain line first, then the accent line blurs into focus
      .fromTo(
        ".hero-line",
        { opacity: 0, y: 20, filter: "blur(8px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "power2.out" },
        "-=0.9"
      )
      .fromTo(
        ".hero-accent",
        { opacity: 0, y: 20, filter: "blur(8px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "power2.out" },
        "-=0.5"
      )
      // Ember glow igniting on the accent text — a quick flare that settles
      .fromTo(
        ".hero-accent",
        { filter: "drop-shadow(0 0 0px rgba(255,138,61,0))" },
        { filter: "drop-shadow(0 0 22px rgba(255,138,61,0.9))", duration: 0.35, ease: "power2.out" }
      )
      .to(".hero-accent", {
        filter: "drop-shadow(0 0 8px rgba(255,138,61,0.45))",
        duration: 0.7,
        ease: "power2.inOut",
      })

      // 3. Subtitle
      .fromTo(
        ".hero-subtitle",
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
        "-=0.5"
      )

      // 4. Buttons
      .fromTo(
        ".hero-buttons",
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
        "-=0.3"
      )

      // 5. Preview card drifts in from the right
      .fromTo(
        ".hero-card",
        { opacity: 0, x: 30, scale: 0.96 },
        { opacity: 1, x: 0, scale: 1, duration: 0.8, ease: "power2.out" },
        "-=0.5"
      )

      // 6. Progress bar fills to its resting value
      .fromTo(
        ".hero-card-bar",
        { width: "0%" },
        { width: "68%", duration: 0.9, ease: "power2.out" },
        "-=0.3"
      );

    // Card keeps a slow float going, echoing the drifting embers behind it
    gsap.to(".hero-card", {
      y: -10,
      duration: 3.5,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
      delay: 2,
    });
  }, { scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden px-6 pt-28 pb-24"
    >
      {/* Ember atmosphere — warm glow + rising ember particles, distinct from COOD's cool purple orb */}
      <div ref={atmosphereRef} className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-175 h-175 rounded-full opacity-25 blur-[140px]"
          style={{ background: `radial-gradient(circle, ${EMBER_DEEP}, transparent 70%)` }}
        />
        <EmberSparks />
      </div>

      <div className="relative max-w-6xl mx-auto grid lg:grid-cols-[1.05fr_0.95fr] gap-14 lg:gap-10 items-center">
        <div>
          <h1 className="text-4xl md:text-6xl font-bold leading-tight">
            <span className="hero-line inline">We help you build </span>
            <span
              className="hero-accent inline"
              style={{
                background: EMBER_GRADIENT,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              your own learning platform.
            </span>
          </h1>

          <p className="hero-subtitle text-neutral-400 text-lg max-w-xl mt-6 leading-relaxed">
            Build the school you wish you had. Instructors create the courses,
            students earn their way through it —{" "}
            <span style={{ color: EMBER_AMBER }}>XP</span>,{" "}
            <span style={{ color: EMBER_AMBER }}>AI tutor</span>,{" "}
            <span style={{ color: EMBER_AMBER }}>leaderboard</span> included.
          </p>

          <div className="hero-buttons flex flex-wrap items-center gap-x-7 gap-y-4 mt-10">
            <a
              href="#book"
              className="text-base font-bold px-8 py-4 rounded-xl text-black transition-all duration-300 hover:scale-105 shadow-[0_0_24px_2px_rgba(255,94,26,0.35)] hover:shadow-[0_0_48px_10px_rgba(255,94,26,0.55)]"
              style={{ background: EMBER_GRADIENT }}
            >
              Deploy your academy
            </a>
            <Link
              href="/academies"
              className="group text-sm font-medium text-[#9C9186] hover:text-white transition-colors duration-300 inline-flex items-center gap-1.5"
            >
              Browse academies
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>
        </div>

        <HeroPreviewCard />
      </div>
    </section>
  );
}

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
      id="how"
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
            A gamified coding academy — six paths, an AI tutor, spaced
            repetition review.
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

export default function EmberLanding() {
  return (
    <div className="min-h-screen relative bg-[#0D0805] text-white font-sans">
      <EmberGrain />
      <EmberNav />
      <Hero />
      <HowItWorks />
      <Features />
      <ProofStrip />
      <CTA />
      <EmberFooter />
      <BackgroundIcons />

    </div>
  );
}