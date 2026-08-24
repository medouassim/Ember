"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import HeroAtmosphere from "./HeroAtmosphere";
import { useOptionalUser } from "@/lib/hooks/useOptionalUser";
import { usePaths } from "@/lib/hooks/usePaths";
import { useProgress, toFloorMapFloors } from "@/lib/hooks/useProgress";
import { getRankProgress } from "@/lib/rank";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Hero() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const pathsRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const atmosRef = useRef<HTMLDivElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);

  // Logged out (or not yet resolved): the exact example data the terminal
  // has always shown. Logged in: swapped for the real thing once it loads —
  // this never gates or delays the entrance timeline below.
  const { isLoggedIn, user } = useOptionalUser();
  const { data: paths } = usePaths();
  const { data: progress } = useProgress(isLoggedIn ? user?.activePathId : null);

  const showReal = isLoggedIn && !!user;
  const activePath = paths?.find((p) => p._id === user?.activePathId);
  const rankInfo = user ? getRankProgress(user.xp) : null;
  const currentFloor = progress
    ? toFloorMapFloors(progress.floors).find((f) => f.status === "current")?.number
    : undefined;

  const terminalRank = showReal ? user!.rank : "crasher";
  const terminalXp = showReal
    ? `${user!.xp} / ${rankInfo?.nextMinXp ?? user!.xp}`
    : "0 / 100";
  const terminalFloor = showReal ? currentFloor ?? 0 : 0;
  const terminalHouse = showReal
    ? activePath?.name ?? "Not enrolled yet"
    : "Undeclared";

  useGSAP(() => {

    // ── Cinematic entrance sequence ────────────────────────────────
    const tl = gsap.timeline({ delay: 0.3 });

    // 1. Orb pulses in from nothing
    tl.fromTo(orbRef.current,
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 1, duration: 1.2, ease: "power2.out" }
    )

    // 2. "Your journey" appears
    .fromTo(".reveal-1",
      { opacity: 0, y: 20, filter: "blur(8px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "power2.out" },
      "-=0.4"
    )

    // 3. "starts" appears
    .fromTo(".reveal-2",
      { opacity: 0, y: 20, filter: "blur(8px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "power2.out" },
      "-=0.4"
    )

    // 4. "here." appears
    .fromTo(".reveal-3",
      { opacity: 0, y: 20, filter: "blur(8px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "power2.out" },
      "-=0.4"
    )

    // 5. Small pause — let it breathe
    .to({}, { duration: 0.6 })

    // 6. Teaser text fades out
    .to(".teaser-text",
      { opacity: 0, y: -20, duration: 0.5, ease: "power2.in" }
    )

    // 7. Main title fades in
    .fromTo(".main-title",
      { opacity: 0, scale: 0.95, filter: "blur(4px)" },
      { opacity: 1, scale: 1, filter: "blur(0px)", duration: 1, ease: "power2.out" },
      "-=0.2"
    )

    // 8. Scroll indicator appears
    .fromTo(".scroll-indicator",
      { opacity: 0 },
      { opacity: 1, duration: 0.6, ease: "power2.out" },
      "-=0.2"
    )

    // 9. Coordinates appear
    .fromTo(".hero-coords",
      { opacity: 0 },
      { opacity: 1, duration: 0.6, ease: "power2.out" },
      "-=0.4"
    )

    // 10. Terminal card appears
    .fromTo(terminalRef.current,
      { opacity: 0, y: 20, filter: "blur(8px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "power2.out" },
      "-=0.2"
    );

    // ── Scroll: pin + swap hero → paths ───────────────────────────
    const swapTl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top top",
        end: "+=100%",
        scrub: 1,
        pin: true,
        pinSpacing: false,
        anticipatePin: 1,
      },
    });

    // Orb explodes outward
    swapTl.to(orbRef.current, {
      scale: 8,
      opacity: 0,
      duration: 0.5,
      ease: "power2.in",
    });

    // Hero text fades out
    swapTl.to(textRef.current, {
      opacity: 0,
      y: -40,
      scale: 0.95,
      duration: 0.4,
      ease: "power1.in",
    }, "<");

    // Atmosphere clears out with the text — keeps the paths grid clean
    swapTl.to(atmosRef.current, {
      opacity: 0,
      duration: 0.3,
      ease: "power1.in",
    }, "<");

    // Terminal card clears out with the text
    swapTl.to(terminalRef.current, {
      opacity: 0,
      y: -40,
      scale: 0.95,
      duration: 0.4,
      ease: "power1.in",
    }, "<");

    // Paths fade in
    swapTl.fromTo(pathsRef.current,
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.4, ease: "power1.out" },
      "-=0.1"
    );

    // Path cards stagger in
    swapTl.from(".path-card",
      { opacity: 0, y: 20, stagger: 0.08, duration: 0.3, ease: "power2.out" },
      "-=0.2"
    );

  }, { scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen overflow-hidden grid place-items-center"
    >
      {/* ── Background orb ── */}
      <div
        ref={orbRef}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-75 h-75 rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, #7C3AED 0%, #4C1D95 40%, transparent 70%)",
          filter: "blur(40px)",
          opacity: 0,
        }}
      />

      {/* ── Floating universe glyphs + code fragments ── */}
      <div ref={atmosRef} className="absolute inset-0">
        <HeroAtmosphere />
      </div>

      {/* ── Ambient glow (always visible) ── */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 rounded-full pointer-events-none opacity-10"
        style={{
          background: "radial-gradient(circle, #7C3AED, transparent 70%)",
          filter: "blur(80px)",
        }}
      />

      {/* ── Hero text ── */}
      <div
        ref={textRef}
        className="relative text-center px-6 max-w-4xl mx-auto"
        style={{ gridArea: "1 / 1" }}
      >
        {/* Teaser words — reveal one by one */}
        <div className="teaser-text mb-8">
          <p className="reveal-1 text-2xl font-light text-[#737373] opacity-0">
            Your journey
          </p>
          <p className="reveal-2 text-2xl font-light text-[#525252] opacity-0">
            starts
          </p>
          <p className="reveal-3 text-2xl font-light text-[#737373] opacity-0">
            here.
          </p>
        </div>

        {/* Main title */}
        <h1 className="main-title text-8xl font-black leading-none tracking-tight mb-0 opacity-0">
          <span className="text-white block">It&apos;s All</span>
          <span
            className="block italic"
            style={{
              background: "linear-gradient(135deg, #7C3AED, #E14011)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Cood
          </span>
          <span className="text-white block">Man!</span>
        </h1>

        {/* Scroll indicator */}
        <div className="scroll-indicator opacity-0 mt-16 flex flex-col items-center gap-2">
          <span className="text-xs text-[#525252] font-mono tracking-widest uppercase">
            scroll to begin
          </span>
          <div className="w-px h-8 bg-linear-to-b from-[#525252] to-transparent animate-pulse" />
        </div>

        {/* Coordinates */}
        <p className="hero-coords opacity-0 mt-8 text-xs text-[#525252] font-mono">
          LOC: 36.2641° N, 2.7539° E · Médéa, DZ
        </p>
      </div>

      {/* Terminal card */}
      <div
        ref={terminalRef}
        className="absolute bottom-8 left-8 w-64 rounded-xl border border-[#2E2E2E] bg-[#111111]/90 p-4 font-mono text-xs opacity-0"
        style={{ boxShadow: "0 0 30px rgba(124, 58, 237, 0.15)" }}
      >
        <div className="flex items-center gap-1.5 mb-3">
          <span className="w-2.5 h-2.5 rounded-full bg-[#E14011]/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#F5C518]/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]/70" />
          <span className="ml-2 text-[#525252]">student@cood</span>
        </div>
        <p className="text-[#737373] mb-1">
          RANK: <span className="text-white capitalize">{terminalRank}</span>
        </p>
        <p className="text-[#737373] mb-1">
          XP: <span className="text-white">{terminalXp}</span>
        </p>
        <p className="text-[#737373] mb-1">
          FLOOR: <span className="text-white">{terminalFloor}</span>
        </p>
        <p className="text-[#737373]">
          HOUSE: <span className="text-white">{terminalHouse}</span>
        </p>
      </div>

    </section>
  );
}