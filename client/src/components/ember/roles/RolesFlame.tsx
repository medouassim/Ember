"use client";

import { useEffect, useRef } from "react";

// Lights the three tongues once, left to right, the first time the flame is
// fully in view. The server HTML is the resting, evenly lit state, so without
// JS or with reduced motion nothing changes. The sequence is CSS (forge.css,
// .forge-roles-flame); this only sets data-flame: "armed" (dim, waiting) then
// "lit" (playing). An IntersectionObserver, so it doesn't depend on the pin's
// scroll positions.
export default function RolesFlame({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    el.dataset.flame = "armed";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.flame = "lit";
        observer.disconnect();
      },
      { threshold: 1 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      delete el.dataset.flame;
    };
  }, []);

  return (
    <div ref={ref} className={`forge-roles-flame ${className ?? ""}`}>
      {children}
    </div>
  );
}
