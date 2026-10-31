"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useOptionalUser } from "@/lib/hooks/useOptionalUser";
import { useAcademy } from "@/lib/academy-context";
import { readableOn, safeTheme } from "@/lib/academyLanding";

const LINK =
  "whitespace-nowrap text-sm font-medium text-text underline-offset-4 hover:underline rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-text";

export default function Navbar() {
  const params = useParams();
  const academySlug = params.academySlug as string;
  const { isLoggedIn } = useOptionalUser();
  const academy = useAcademy();
  const theme = safeTheme(academy.theme);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-3">
      {/* Long names truncate on phones so the links always fit */}
      <span className="min-w-0 truncate text-base sm:text-lg font-bold text-text tracking-tight" title={academy.name}>
        {academy.name}
      </span>

      <div className="flex shrink-0 items-center gap-4 sm:gap-8">
        <a href="#paths" className={LINK}>
          Paths
        </a>

        {isLoggedIn ? (
          <Link href={`/academies/${academySlug}/app/dashboard`} className={LINK}>
            <span className="sm:hidden">Dashboard</span>
            <span className="hidden sm:inline">Go to Dashboard</span>
          </Link>
        ) : (
          <>
            <Link href={`/academies/${academySlug}/login`} className={LINK}>
              Log in
            </Link>
            <Link
              href={`/academies/${academySlug}/register`}
              className="whitespace-nowrap text-sm font-semibold px-3 sm:px-4 py-2 rounded-lg transition-all hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
              style={{
                background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))",
                // Black or white, whichever reads on both ends of the gradient.
                color: readableOn(theme.primaryColor, theme.secondaryColor),
              }}
            >
              <span className="sm:hidden">Join</span>
              <span className="hidden sm:inline">Start Your Journey</span>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
