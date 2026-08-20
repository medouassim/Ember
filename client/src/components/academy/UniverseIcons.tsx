// Simple generic stroke icons — not tied to any franchise's actual logo,
// just shapes that evoke each universe's theme. Shared between the hero
// atmosphere layer and the paths grid so the same glyph always means the
// same universe across the site.

export function IconWand({ size = "24" }: { size?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 20L16 8" />
      <path d="M15 3l1.5 1.5M19 3l-1 1M21 6l-1.5 1.5" />
    </svg>
  );
}

export function IconBolt({ size = "24" }: { size?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z" />
    </svg>
  );
}

export function IconWing({ size = "24" }: { size?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 15c4-2 6-6 6-11 3 3 3 8 0 12 3-1 6-4 7-8 1 4-1 9-5 11-3 1-6 0-8-4z" />
    </svg>
  );
}

export function IconFist({ size = "24" }: { size?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M12 2l2 6 6-3-3 6 6 2-6 2 3 6-6-3-2 6-2-6-6 3 3-6-6-2 6-2-3-6 6 3z" />
    </svg>
  );
}

export function IconEye({ size = "24" }: { size?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function IconRocket({ size = "24" }: { size?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 2c3 2 5 6 5 10-1 1-2 2-5 2s-4-1-5-2c0-4 2-8 5-10z" />
      <path d="M9 14l-3 3 1 3 3-3M15 14l3 3-1 3-3-3" />
      <circle cx="12" cy="9" r="1.4" />
    </svg>
  );
}