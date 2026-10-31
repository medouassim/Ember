import type { BackgroundProps, BackgroundThumbnailProps } from "./types";
import NeutralBackground from "./NeutralBackground";

// Presets 2–10 until they're designed: the neutral default, so nothing odd can
// show even if one were stored. Never offered to owners (ready: false).
export default function PlaceholderBackground({ theme }: BackgroundProps) {
  return <NeutralBackground theme={theme} />;
}

export function PlaceholderThumbnail({ theme }: BackgroundThumbnailProps) {
  return (
    <div
      className="absolute inset-0"
      style={{
        background: theme.surfaceColor,
        backgroundImage: `repeating-linear-gradient(135deg, transparent 0 8px, color-mix(in srgb, ${theme.borderColor} 60%, transparent) 8px 9px)`,
      }}
    />
  );
}
