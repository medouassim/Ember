import type { AcademyHeroBackground, AcademyTheme } from "@/types/Academy";
import { cloudinaryImageUrl } from "@/lib/academyLanding";
import { findReadyPreset } from "./registry";
import NeutralBackground from "./NeutralBackground";
import ImageBackground from "./ImageBackground";

/**
 * The academy's hero background: the uploaded image, a ready preset, or the
 * neutral default. Anything unknown, unready or malformed falls back to the
 * default, so a stored value can never break the page.
 */
export default function HeroBackground({
  background,
  theme,
  academy,
}: {
  background: Partial<AcademyHeroBackground> | undefined;
  theme: AcademyTheme;
  academy: { name: string; slug: string };
}) {
  const imageUrl = background?.image?.url;
  if (background?.kind === "image" && typeof imageUrl === "string" && cloudinaryImageUrl(imageUrl, 1600)) {
    return <ImageBackground url={imageUrl} theme={theme} />;
  }

  const preset = background?.kind === "preset" ? findReadyPreset(background.presetId) : undefined;
  if (preset) {
    return (
      <>
        <div className="absolute inset-0" style={{ background: theme.backgroundColor }} />
        <preset.Background theme={theme} academy={academy} />
      </>
    );
  }

  return <NeutralBackground theme={theme} />;
}
