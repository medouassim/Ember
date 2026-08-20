"use client";

import { useAuth } from "@/lib/auth-context";
import StudentDashboard from "@/components/app/StudentDashboard";
import InstructorDashboard from "@/components/app/InstructorDashboard";

export default function DashboardPage() {
  const { user } = useAuth();

  if (!user) return null;

  if (user.role === "instructor" || user.role === "owner") {
    return <InstructorDashboard user={user} />;
  }

  return <StudentDashboard user={user} />;
}