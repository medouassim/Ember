import Link from "next/link";
import React from "react";

const ORANGE = "#FF6A39";

const NAV_LINKS = ["Platform", "Infrastructure", "Pricing", "Docs"];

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
    desc: "A full gamified learning experience — paths, floors, ranks, an AI tutor, spaced repetition.",
  },
  {
    n: "04",
    title: "Instructors",
    desc: "Real educators create lessons and quizzes inside their academy — no code required.",
  },
];

const FEATURES = [
  {
    title: "Instructor dashboard",
    desc: "Create, edit, and manage lessons and quizzes. No code required, just content.",
  },
  {
    title: "Gamified student experience",
    desc: "Visual roadmap, XP, ranks, an AI tutor, spaced repetition review — built in from day one.",
  },
  {
    title: "Academy-scoped leaderboard",
    desc: "Rankings scoped to each academy — students compete within their own school.",
  },
  {
    title: "Flexible plans",
    desc: "Free and premium tiers per academy. Simple to configure, simple to change.",
  },
];

function NavBar() {
  return (
    <header className="w-full border-b border-white/10">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <span
            className="text-xl font-bold tracking-tight"
            style={{ color: ORANGE }}
          >
            Ember
          </span>
        </div>
        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link}
              href="#"
              className="text-sm text-neutral-400 hover:text-white transition-colors"
            >
              {link}
            </a>
          ))}
        </nav>
        <button
          className="text-sm font-semibold px-4 py-2 rounded-md text-black transition-opacity hover:opacity-90"
          style={{ backgroundColor: ORANGE }}
        >
          Request Demo
        </button>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="max-w-6xl mx-auto px-6 pt-20 pb-16">
      <p className="text-xs tracking-widest uppercase text-neutral-500 mb-4">
        Infrastructure for gamified coding academies
      </p>
      <h1 className="text-4xl md:text-6xl font-bold leading-tight max-w-3xl">
        Give your academy a gamified learning experience{" "}
        <span style={{ color: ORANGE }}>your instructors build themselves.</span>
      </h1>
      <p className="text-neutral-400 text-lg max-w-2xl mt-6 leading-relaxed">
        Ember is the underlying platform for schools that want paths, XP,
        ranks, an AI tutor, and spaced repetition — without writing a single
        line of code. Instructors author lessons. Students learn. You run
        your academy.
      </p>
      <div className="flex flex-wrap items-center gap-4 mt-8">
        <button
          className="text-sm font-semibold px-6 py-3 rounded-md text-black transition-opacity hover:opacity-90"
          style={{ backgroundColor: ORANGE }}
        >
          Deploy your academy
        </button>
        <button className="text-sm font-semibold px-6 py-3 rounded-md border border-white/15 text-white hover:bg-white/5 transition-colors">
          Browse academies
        </button>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-20 border-t border-white/10">
      <h2 className="text-2xl md:text-3xl font-bold mb-2">How it works</h2>
      <p className="text-neutral-400 mb-12 max-w-xl">
        From platform to classroom — the path every academy on Ember takes.
      </p>
      <div className="grid md:grid-cols-4 gap-8">
        {HOW_IT_WORKS.map((step) => (
          <div key={step.n} className="flex flex-col gap-3">
            <span
              className="text-sm font-mono font-semibold"
              style={{ color: ORANGE }}
            >
              {step.n}
            </span>
            <h3 className="font-semibold text-white">{step.title}</h3>
            <p className="text-sm text-neutral-400 leading-relaxed">
              {step.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Features() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-20 border-t border-white/10">
      <h2 className="text-2xl md:text-3xl font-bold mb-2">
        Built for real academies
      </h2>
      <p className="text-neutral-400 mb-12 max-w-xl">
        Everything a school needs to run a gamified learning experience,
        without building the platform themselves.
      </p>
      <div className="grid md:grid-cols-2 gap-6">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="border border-white/10 rounded-lg p-6 hover:border-white/20 transition-colors"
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
        <button className="text-sm font-semibold px-5 py-2.5 rounded-md border border-white/15 text-white hover:bg-white/5 transition-colors self-start md:self-auto">
          View academy → <Link href="/academies/cood" />
        </button>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-20 border-t border-white/10 text-center">
      <h2 className="text-2xl md:text-3xl font-bold mb-4">
        Ready to build your academy?
      </h2>
      <p className="text-neutral-400 mb-8 max-w-xl mx-auto">
        Set up your paths, invite your instructors, and start teaching —
        all inside your own space on Ember.
      </p>
      <button
        className="text-sm font-semibold px-6 py-3 rounded-md text-black transition-opacity hover:opacity-90"
        style={{ backgroundColor: ORANGE }}
      >
        Deploy your academy
      </button>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/10">
      <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
        <span className="text-sm text-neutral-500">
          © {new Date().getFullYear()} Ember. All rights reserved.
        </span>
        <div className="flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <a
              key={link}
              href="#"
              className="text-sm text-neutral-500 hover:text-white transition-colors"
            >
              {link}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

export default function EmberLanding() {
  return (
    <div className="min-h-screen bg-black text-white font-sans">
      <NavBar />
      <Hero />
      <HowItWorks />
      <Features />
      <ProofStrip />
      <CTA />
      <Footer />
    </div>
  );
}