"use client";

import { ReactNode, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { JimmyProvider } from "@/lib/jimmy-context";
import { useAcademy } from "@/lib/academy-context";
import Sidebar from "@/components/app/Sidebar";
import JimmyButton from "@/components/app/JimmyButton";
import PomodoroWidget from "@/components/app/PomodoroWidget";

function AppGuard({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const academy = useAcademy();
  const router = useRouter();
  const params = useParams();
  const academySlug = params.academySlug as string;

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.push(`/academies/${academySlug}/login`);
      return;
    }

    // Make sure the logged-in user actually belongs to THIS academy
    if (user.academyId !== academy._id) {
      router.push(`/academies/${academySlug}/login`);
      return;
    }
  }, [loading, user, academy, academySlug, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-text-muted">Loading...</p>
      </div>
    );
  }

  if (!user || user.academyId !== academy._id) {
    return null; // redirecting, render nothing
  }

  return (
    <JimmyProvider>
      <div className="flex min-h-screen bg-background">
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