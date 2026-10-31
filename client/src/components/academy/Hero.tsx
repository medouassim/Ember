"use client";

import { type ReactNode, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useOptionalUser } from "@/lib/hooks/useOptionalUser";
import { usePaths } from "@/lib/hooks/usePaths";
import { usePathProgress } from "@/lib/hooks/usePathProgress";
import { getRankProgress } from "@/lib/rank";
import { useAcademy } from "@/lib/academy-context";
import { ensureContrast, formatLocation, mixHex, readableMuted, safeTheme } from "@/lib/academyLanding";
import type { HeroStatsCardStyle } from "./backgrounds/types";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Hero({
  background,
  icons,
  statsCard = "card",
}: {
  // The academy's background and floating icons, rendered on the server by the
  // landing page (backgrounds/HeroBackground, icons/HeroIcons).
  background?: ReactNode;
  icons?: ReactNode;
  statsCard?: HeroStatsCardStyle;
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const pathsRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const coordsRef = useRef<HTMLParagraphElement>(null);

  const academy = useAcademy();
  // The owner's tagline; until they set one, "Welcome to" + the academy's name
  // in the same three-line layout. Empty parts aren't rendered.
  const hasTagline = Boolean(academy.tagline.prefix.trim() || academy.tagline.highlight.trim() || academy.tagline.suffix.trim());
  const tagline = hasTagline
    ? academy.tagline
    : { prefix: "Welcome to", highlight: academy.name, suffix: "" };
  // "LOC: 36.2641° N, 2.7539° E · Médéa, DZ", just the place, or nothing.
  const locationLine = formatLocation(academy.location);

  // Colours derived from the academy's theme so every hero text passes on any
  // theme: small grey text at AA (4.5:1), the gradient title's two stops at 3:1
  // (large text) on the background, and a halo in the background colour so the
  // title also reads where it crosses the glowing orb.
  const theme = safeTheme(academy.theme);
  // The orb's glow tints the background behind the centred text, so small text
  // is checked against the tinted background too.
  const glowTints = [theme.backgroundColor, mixHex(theme.backgroundColor, theme.primaryColor, 0.3), mixHex(theme.backgroundColor, theme.secondaryColor, 0.3)];
  const quietText = readableMuted(theme, glowTints);
  const cardMuted = readableMuted(theme, theme.surfaceColor);
  const titleFrom = ensureContrast(theme.primaryColor, theme.backgroundColor, 3.5);
  const titleTo = ensureContrast(theme.secondaryColor, theme.backgroundColor, 3.5);
  const bg = theme.backgroundColor;
  const titleHalo = `drop-shadow(0 0 2px ${bg}) drop-shadow(0 0 6px ${bg}) drop-shadow(0 0 16px ${bg})`;

  // Logged out (or not yet resolved): the exact example data the terminal
  // has always shown. Logged in: swapped for the real thing once it loads —
  // this never gates or delays the entrance timeline below.
  const { isLoggedIn, user } = useOptionalUser();
  // Learning state arrives nested on the user from /users/me.
  const profile = user?.studentProfile;
  const { data: paths } = usePaths(isLoggedIn);
  const { data: progress } = usePathProgress(isLoggedIn ? profile?.activePathId : null);

  // Only students have a profile, so instructors/owners keep the example data.
  const showReal = isLoggedIn && !!user && !!profile;
  const activePath = paths?.find((p) => p._id === profile?.activePathId);
  const rankInfo = profile ? getRankProgress(profile.xp) : null;
  // The floor the server marks current (none once everything is done).
  const currentFloorName = progress?.floors.find((f) => f.state === "current")?.name;

  const terminalRank = showReal ? profile!.rank : "crasher";
  const terminalXp = showReal
    ? `${profile!.xp} / ${rankInfo?.nextMinXp ?? profile!.xp}`
    : "0 / 100";
  const terminalFloor = showReal
    ? currentFloorName ?? (progress ? "All clear" : "—")
    : "Getting started";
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

    // 9. Location line appears (only if the academy set one)
    if (coordsRef.current) {
      tl.fromTo(coordsRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.6, ease: "power2.out" },
        "-=0.4"
      );
    }

    // 10. Terminal card appears
    tl.fromTo(terminalRef.current,
      { opacity: 0, y: 20, filter: "blur(8px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "power2.out" },
      "-=0.2"
    );

    // Reduced motion: no entrance, straight to the final state.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      tl.progress(1);
    }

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

    // Background and icons clear out with the text — keeps the paths grid clean
    swapTl.to(".hero-backdrop", {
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
      className="relative min-h-screen overflow-hidden grid grid-rows-[1fr_auto] sm:grid-rows-1 place-items-center"
    >
      {/* ── The academy's background (default glow, preset or image) ── */}
      <div className="hero-backdrop absolute inset-0">{background}</div>

      {/* ── Background orb ── */}
      <div
        ref={orbRef}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-75 h-75 rounded-full pointer-events-none"
        style={{
          // Toned into the background so the title stays readable over it.
          background: "radial-gradient(circle, color-mix(in srgb, var(--color-primary) 70%, var(--color-background)) 0%, color-mix(in srgb, var(--color-primary) 45%, var(--color-background)) 40%, transparent 70%)",
          filter: "blur(40px)",
          opacity: 0,
        }}
      />

      {/* ── The academy's floating icons ── */}
      <div className="hero-backdrop absolute inset-0">{icons}</div>

      {/* ── Ambient glow (always visible) ── */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 rounded-full pointer-events-none opacity-10"
        style={{
          background: "radial-gradient(circle, var(--color-primary), transparent 70%)",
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
          <p className="reveal-1 text-2xl font-light text-text-muted opacity-0">
            Your journey
          </p>
          <p className="reveal-2 text-2xl font-light opacity-0" style={{ color: quietText }}>
            starts
          </p>
          <p className="reveal-3 text-2xl font-light text-text-muted opacity-0">
            here.
          </p>
        </div>

        {/* Main title */}
        <h1 className="main-title text-[clamp(2.5rem,11vw,6rem)] [overflow-wrap:anywhere] font-black leading-none tracking-tight mb-0 opacity-0">
          {tagline.prefix.trim() && <span className="text-text block">{tagline.prefix}</span>}
          <span
            className="block italic"
            style={{
              background: `linear-gradient(135deg, ${titleFrom}, ${titleTo})`,
              filter: titleHalo,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {tagline.highlight}
          </span>
          {tagline.suffix.trim() && <span className="text-text block">{tagline.suffix}</span>}
        </h1>

        {/* Scroll indicator */}
        <div className="scroll-indicator opacity-0 mt-16 flex flex-col items-center gap-2">
          <span className="text-xs font-mono tracking-widest uppercase" style={{ color: quietText }}>
            scroll to begin
          </span>
          <div className="w-px h-8 bg-linear-to-b from-[#525252] to-transparent animate-pulse" />
        </div>

        {/* Location (the academy's own setting; hidden when unset) */}
        {locationLine && (
          <p ref={coordsRef} className="opacity-0 mt-8 text-xs font-mono" style={{ color: quietText }}>
            {locationLine}
          </p>
        )}
      </div>

      {/* Progress card: a terminal window with the Code preset, a plain card otherwise */}
      <div
        ref={terminalRef}
        className={`relative row-start-2 mb-8 w-64 rounded-xl border border-border p-4 text-xs opacity-0 sm:absolute sm:row-start-auto sm:bottom-8 sm:left-8 sm:mb-0 ${statsCard === "terminal" ? "font-mono" : ""}`}
        style={{ background: `color-mix(in srgb, ${theme.surfaceColor} 92%, transparent)`, boxShadow: "0 0 30px color-mix(in srgb, var(--color-primary) 15%, transparent)" }}
      >
        {statsCard === "terminal" && (
          <div className="flex items-center gap-1.5 mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E14011]/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#F5C518]/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]/70" />
            <span className="ml-2" style={{ color: cardMuted }}>student@{academy.slug}</span>
          </div>
        )}
        {[
          ["Rank", terminalRank, "capitalize"],
          ["XP", terminalXp, ""],
          ["Floor", terminalFloor, ""],
          ["Path", terminalHouse, ""],
        ].map(([label, value, extra], i, rows) => (
          <p key={label} className={i < rows.length - 1 ? "mb-1" : ""} style={{ color: cardMuted }}>
            {statsCard === "terminal" ? `${label.toUpperCase()}:` : `${label}:`}{" "}
            <span className={`text-text ${extra}`}>{value}</span>
          </p>
        ))}
      </div>

    </section>
  );
}