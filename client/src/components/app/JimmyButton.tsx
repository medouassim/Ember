"use client";

import { useState } from "react";
import JimmyPanel from "./JimmyPanel";

export default function JimmyButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? "Close Jimmy" : "Ask Jimmy"}
        aria-expanded={isOpen}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center text-2xl leading-none text-white shadow-lg transition-transform hover:scale-105"
        style={{ background: "linear-gradient(135deg, #7C3AED, #E14011)" }}
      >
        {!isOpen && (
          <span
            className="absolute inset-0 rounded-full animate-ping"
            style={{ background: "#7C3AED", opacity: 0.35 }}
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
          <span className="relative">🔥</span>
        )}
      </button>

      <JimmyPanel isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
