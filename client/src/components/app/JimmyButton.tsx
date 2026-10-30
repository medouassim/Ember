"use client";

import { useState } from "react";
import JimmyPanel from "./JimmyPanel";
import { useJimmyContext } from "@/lib/jimmy-context";
import { useAcademy } from "@/lib/academy-context";
import { tutorName as getTutorName } from "@/lib/tutorName";

export default function JimmyButton() {
  const [isOpen, setIsOpen] = useState(false);
  const { suspended } = useJimmyContext();
  const tutorName = getTutorName(useAcademy());

  if (suspended) return null;

  return (
    <>
      <button
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? `Close ${tutorName}` : `Ask ${tutorName}`}
        aria-expanded={isOpen}
        className="group fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl flex items-center justify-center text-2xl leading-none text-white shadow-xl transition-all hover:-translate-y-1 hover:shadow-primary/30"
        style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))", boxShadow: "0 10px 28px color-mix(in srgb, var(--color-primary) 28%, transparent)" }}
      >
        {!isOpen && (
          <span
            className="absolute inset-0 rounded-2xl animate-ping"
            style={{ background: "var(--color-primary)", opacity: 0.35 }}
          />
        )}
        {isOpen ? (
          <svg
            className="relative"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        ) : (
          <span className="relative transition-transform group-hover:scale-110">🔥</span>
        )}
      </button>

      <JimmyPanel isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
