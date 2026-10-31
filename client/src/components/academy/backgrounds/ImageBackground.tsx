import type { AcademyTheme } from "@/types/Academy";
import { HERO_IMAGE_WIDTHS, cloudinaryImageUrl } from "@/lib/academyLanding";

/**
 * The scrim over any background image, in the academy's background colour:
 * 72% over the whole picture, close to solid behind the centred headline and
 * under the navbar, so hero text keeps the contrast it has on the plain
 * background (measured on a white image, see PLAN.md, Session G).
 */
export function heroScrim(backgroundColor: string): string {
  const alpha = (percent: number) => `color-mix(in srgb, ${backgroundColor} ${percent}%, transparent)`;
  return [
    // behind the headline, the scroll hint and the location line
    `radial-gradient(ellipse 48% 46% at 50% 50%, ${alpha(92)} 0%, ${alpha(92)} 62%, transparent 100%)`,
    // under the navbar
    `linear-gradient(to bottom, ${alpha(80)} 0, transparent 140px)`,
    alpha(72),
  ].join(", ");
}

/** The owner's uploaded picture, resized by Cloudinary, under the scrim. */
export default function ImageBackground({ url, theme }: { url: string; theme: AcademyTheme }) {
  const widest = HERO_IMAGE_WIDTHS[HERO_IMAGE_WIDTHS.length - 1];
  const src = cloudinaryImageUrl(url, 1600);
  if (!src) return null;
  const srcSet = HERO_IMAGE_WIDTHS.map((w) => `${cloudinaryImageUrl(url, w)} ${w}w`).join(", ");

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true" style={{ background: theme.backgroundColor }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary already resizes and formats it */}
      <img
        src={src}
        srcSet={srcSet}
        sizes="100vw"
        alt=""
        decoding="async"
        width={widest}
        height={Math.round((widest * 10) / 16)}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0" style={{ background: heroScrim(theme.backgroundColor) }} />
    </div>
  );
}
