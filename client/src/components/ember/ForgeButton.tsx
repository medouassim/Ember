import Link from "next/link";
import { FORGE_FOCUS } from "./emberTheme";

// Chamfer from hero-reference.html. clip-path also clips outlines and
// box-shadows, so the cut lives on the inner span: the link itself keeps a
// visible focus ring and carries the glow as a drop-shadow that follows the cut.
const CHAMFER_14 =
  "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))";

type ForgeButtonProps = {
  href: string;
  // "primary" is the single hottest element on screen: use it once per view.
  variant: "primary" | "secondary";
  size?: "md" | "lg";
  className?: string;
  children: React.ReactNode;
};

export default function ForgeButton({
  href,
  variant,
  size = "lg",
  className = "",
  children,
}: ForgeButtonProps) {
  if (variant === "primary") {
    return (
      <Link
        href={href}
        className={`inline-flex drop-shadow-[0_0_16px_rgba(255,150,60,0.45)] transition-[filter,translate] duration-250 hover:-translate-y-px hover:drop-shadow-[0_0_24px_rgba(255,150,60,0.65)] ${FORGE_FOCUS} ${className}`}
      >
        <span
          className="inline-flex min-h-14 items-center bg-forge-heat-4 px-[30px] text-base font-semibold text-forge-ink"
          style={{ clipPath: CHAMFER_14 }}
        >
          {children}
        </span>
      </Link>
    );
  }

  const sizing =
    size === "lg"
      ? "min-h-14 gap-2.5 px-[26px] text-base"
      : "min-h-11 gap-2 px-5 text-[15px]";

  return (
    <Link
      href={href}
      className={`inline-flex items-center border border-forge-line-3 bg-forge-bg/60 font-medium text-forge-text transition-[border-color,box-shadow,color] duration-250 hover:border-forge-heat-2 hover:text-forge-heat-4 hover:shadow-[0_0_24px_rgba(232,100,30,0.25)] ${sizing} ${FORGE_FOCUS} ${className}`}
    >
      {children}
    </Link>
  );
}
