"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import platformAdminApi from "@/lib/platformAdminApi";
import {
  getPlatformAdminToken,
  removePlatformAdminToken,
} from "@/lib/platformAdminAuth";
import {
  EMBER_BG,
  EMBER_BORDER,
  EMBER_DEEP,
  EMBER_SURFACE_DEEP,
  EMBER_TEXT_MUTED,
} from "@/components/ember/emberTheme";
import EmberLogo from "@/components/ember/EmberLogo";
import StatsOverview from "@/components/admin/StatsOverview";
import DirectorySection from "@/components/admin/DirectorySection";

type PlatformAdmin = {
  id: string;
  username: string;
  email: string;
};

function LoadingScreen() {
  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: EMBER_BG }}
    >
      <p style={{ color: EMBER_TEXT_MUTED }}>Loading...</p>
    </div>
  );
}

function Header({
  admin,
  onLogout,
}: {
  admin: PlatformAdmin;
  onLogout: () => void;
}) {
  return (
    <header
      className="sticky top-0 z-30 flex items-center justify-between px-6 md:px-8 py-4 border-b backdrop-blur-xl"
      style={{ borderColor: EMBER_BORDER, background: EMBER_SURFACE_DEEP }}
    >
      <div className="flex items-center gap-3">
        <EmberLogo className="h-9 w-6 drop-shadow-[0_0_10px_rgba(255,130,50,0.5)]" />
        <h1 className="text-lg font-bold text-white">Ember Admin</h1>
      </div>

      <div className="flex items-center gap-4">
        <span className="hidden sm:inline text-sm" style={{ color: EMBER_TEXT_MUTED }}>{admin.username}</span>
        <button
          onClick={onLogout}
          className="text-sm font-medium px-3 py-2 rounded-lg border transition-colors hover:bg-white/5"
          style={{ borderColor: EMBER_BORDER, color: "#C9BDAE" }}
        >
          Log out
        </button>
      </div>
    </header>
  );
}

export default function PlatformAdminDashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<PlatformAdmin | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function checkAuth() {
      const token = getPlatformAdminToken();
      if (!token) {
        router.push("/admin/login");
        return;
      }

      try {
        const res = await platformAdminApi.get("/admin/me");
        if (!cancelled) setAdmin(res.data.data);
      } catch {
        removePlatformAdminToken();
        if (!cancelled) router.push("/admin/login");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    checkAuth();
    return () => {
      cancelled = true;
    };
  }, [router]);

  function handleLogout() {
    removePlatformAdminToken();
    router.push("/admin/login");
  }

  if (loading) {
    return <LoadingScreen />;
  }

  if (!admin) {
    return null; // redirecting, render nothing
  }

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: EMBER_BG }}>
      <div className="pointer-events-none absolute -top-48 right-0 h-96 w-96 rounded-full opacity-20 blur-3xl" style={{ background: `radial-gradient(circle, ${EMBER_DEEP}, transparent 70%)` }} />
      <Header admin={admin} onLogout={handleLogout} />
      <main className="relative px-6 md:px-8 py-8 md:py-10 max-w-6xl mx-auto">
        <StatsOverview />
        <DirectorySection />
      </main>
    </div>
  );
}
