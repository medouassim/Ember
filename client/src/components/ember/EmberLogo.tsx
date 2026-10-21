import { useId } from "react";

// Ember's "molten drop" mark (docs/ember-redesign/ember-logo.svg, viewBox 64x96).
// Always decorative: the link or heading around it carries the accessible name.
export const EMBER_FLAME_PATH =
  "M32 4 C42 18 54 30 54 50 C54 64 45 74 37 82 L32 94 L27 82 C19 74 10 64 10 50 C10 36 18 28 24 18 C26 26 28 30 32 32 C33 22 34 14 32 4 Z M32 46 C38 54 41 59 41 64 C41 70 37 74 32 74 C27 74 23 70 23 64 C23 59 26 54 32 46 Z";

type EmberLogoProps = {
  // "heat" is the gradient mark; "mono" follows currentColor (light grounds, small sizes).
  variant?: "heat" | "mono";
  className?: string;
};

export default function EmberLogo({ variant = "heat", className }: EmberLogoProps) {
  const gradientId = useId();

  return (
    <svg viewBox="0 0 64 96" aria-hidden="true" focusable="false" className={className}>
      {variant === "heat" && (
        <defs>
          <linearGradient id={gradientId} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#FFE9C4" />
            <stop offset="0.35" stopColor="#FFB35C" />
            <stop offset="0.7" stopColor="#FF7A2A" />
            <stop offset="1" stopColor="#C2410C" />
          </linearGradient>
        </defs>
      )}
      <path
        fill={variant === "heat" ? `url(#${gradientId})` : "currentColor"}
        fillRule="evenodd"
        d={EMBER_FLAME_PATH}
      />
    </svg>
  );
}
