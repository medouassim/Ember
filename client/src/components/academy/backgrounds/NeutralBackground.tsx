import type { BackgroundProps, BackgroundThumbnailProps } from "./types";

// The default for every academy: a soft glow of its primary colour (and a
// fainter one of its secondary) on its own background. No motifs.
function neutralGradient({ primaryColor, secondaryColor, backgroundColor }: BackgroundProps["theme"]) {
  return [
    `radial-gradient(ellipse 70% 55% at 50% 42%, color-mix(in srgb, ${primaryColor} 16%, transparent), transparent 70%)`,
    `radial-gradient(ellipse 45% 40% at 85% 92%, color-mix(in srgb, ${secondaryColor} 10%, transparent), transparent 70%)`,
    backgroundColor,
  ].join(", ");
}

export default function NeutralBackground({ theme }: Pick<BackgroundProps, "theme">) {
  return (
    <div
      className="absolute inset-0 pointer-events-none"
      aria-hidden="true"
      style={{ background: neutralGradient(theme) }}
    />
  );
}

export function NeutralThumbnail({ theme }: BackgroundThumbnailProps) {
  return <div className="absolute inset-0" style={{ background: neutralGradient(theme) }} />;
}
