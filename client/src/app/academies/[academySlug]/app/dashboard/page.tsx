"use client";

import { useAuth } from "@/lib/auth-context";
import StudentDashboard from "@/components/app/StudentDashboard";
import InstructorDashboard from "@/components/app/InstructorDashboard";
import OwnerDashboard from "@/components/app/OwnerDashboard";

export default function DashboardPage() {
  const { user } = useAuth();

  if (!user) return null;

  if (user.role === "owner") {
    return <OwnerDashboard user={user} />;
  }

  if (user.role === "instructor") {
    return <InstructorDashboard user={user} />;
  }

  return <StudentDashboard user={user} />;
}