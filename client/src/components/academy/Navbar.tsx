"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useOptionalUser } from "@/lib/hooks/useOptionalUser";
import { useAcademy } from "@/lib/academy-context";

export default function Navbar() {
  const params = useParams();
  const academySlug = params.academySlug as string;
  const { isLoggedIn } = useOptionalUser();
  const academy = useAcademy();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-5 flex items-center justify-between">
      <span className="text-lg font-bold text-white tracking-tight">
        {academy.name}
      </span>

      <div className="flex items-center gap-8"> 
        <a
          href="#paths"
          className="text-sm font-medium text-[#D4D4D4] hover:text-white transition-colors"
        >
          Paths
        </a>

        {isLoggedIn ? (
          <Link
            href={`/academies/${academySlug}/app/dashboard`}
            className="text-sm font-medium text-[#D4D4D4] hover:text-white transition-colors"
          >
            Go to Dashboard
          </Link>
        ) : (
          <>
            <Link
              href={`/academies/${academySlug}/login`}
              className="text-sm font-medium text-[#D4D4D4] hover:text-white transition-colors"
            >
              Log in
            </Link>
            <Link
              href={`/academies/${academySlug}/register`}
              className="text-sm font-semibold text-white px-4 py-2 rounded-lg transition-all hover:opacity-90"
              style={{
                background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))",
              }}
            >
              Start Your Journey
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}