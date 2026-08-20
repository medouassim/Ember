"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import EmberSparks from "./EmberSparks.tsx";

export default function EmberHero() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const tl = gsap.timeline({ delay: 0.2 });
    tl.from(".ember-pill", { opacity: 0, y: -16, duration: 0.6, ease: "power2.out" })
      .from(".ember-title", { opacity: 0, y: 30, duration: 0.8, ease: "power2.out" }, "-=0.3")
      .from(".ember-subtitle", { opacity: 0, y: 20, duration: 0.6, ease: "power2.out" }, "-=0.4")
      .from(".ember-buttons", { opacity: 0, y: 20, duration: 0.6, ease: "power2.out" }, "-=0.3");
  }, { scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{ background: "#0D0A08" }}
    >
      {/* Ember glow — warm radial glow instead of COOD's purple */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[750px] h-[750px] rounded-full opacity-20 blur-[150px]"
          style={{ background: "radial-gradient(circle, #FF5E1A, transparent 70%)" }}
        />
      </div>

      <EmberSparks />

      <div className="relative text-center px-6 max-w-3xl mx-auto">
        <div className="ember-pill inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#2E2620] bg-[#171310] mb-8">
          <span
            className="w-2 h-2 rounded-full"
            style={{ background: "#FF8A3D", boxShadow: "0 0 6px 1px rgba(255,138,61,0.6)" }}
          />
          <span className="text-xs text-[#8A8177] tracking-widest uppercase font-mono">
            Infrastructure for gamified academies
          </span>
        </div>

        <h1 className="ember-title text-7xl font-black leading-none tracking-tight mb-6 text-white">
          Every great academy
          <br />
          starts with a{" "}
          <span
            className="italic"
            style={{
              background: "linear-gradient(135deg, #FF5E1A, #FFC145)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            spark
          </span>
          .
        </h1>

        <p className="ember-subtitle text-lg text-[#8A8177] leading-relaxed mb-10 max-w-xl mx-auto">
          Give your academy a gamified learning experience — paths, XP, an AI
          tutor, and lessons your instructors write themselves.
        </p>

        <div className="ember-buttons flex items-center justify-center gap-4">
          <Link
            href="/academies"
            className="px-8 py-3 rounded-lg font-semibold text-white transition-all duration-200 hover:opacity-90 hover:scale-105"
            style={{ background: "linear-gradient(135deg, #FF5E1A, #E8420C)" }}
          >
            Explore academies →
          </Link>
          <Link
            href="/start"
            className="px-8 py-3 rounded-lg font-medium text-[#8A8177] border border-[#2E2620] hover:text-white hover:border-[#4A3F33] transition-all duration-200"
          >
            Start your academy
          </Link>
        </div>
      </div>
    </section>
  );
}