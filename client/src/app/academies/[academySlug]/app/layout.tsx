"use client";

import { ReactNode, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { JimmyProvider } from "@/lib/jimmy-context";
import Sidebar from "@/components/app/Sidebar";
import JimmyButton from "@/components/app/JimmyButton";
import PomodoroWidget from "@/components/app/PomodoroWidget";

function AppGuard({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const academySlug = params.academySlug as string;

  useEffect(() => {
    if (!loading && !user) {
      router.push(`/academies/${academySlug}/login`);
    }
  }, [loading, user, academySlug, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center">
        <p className="text-[#737373]">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return null; // redirecting, render nothing
  }

  return (
    <JimmyProvider>
      <div className="flex min-h-screen bg-[#0D0D0D]">
        <Sidebar user={user} academySlug={academySlug} />
        <div className="flex-1">{children}</div>
        {user.role === "student" && (
          <>
            <JimmyButton />
            <PomodoroWidget />
          </>
        )}
      </div>
    </JimmyProvider>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <AppGuard>{children}</AppGuard>
    </AuthProvider>
  );
}