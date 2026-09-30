"use client";

import { useAuth } from "@/lib/auth-context";
import StudentProfile from "@/components/app/StudentProfile";
import InstructorProfile from "@/components/app/InstructorProfile";
import OwnerProfile from "@/components/app/OwnerProfile";

export default function ProfilePage() {
  const { user } = useAuth();

  if (!user) return null;

  if (user.role === "owner") {
    return <OwnerProfile user={user} />;
  }

  if (user.role === "instructor") {
    return <InstructorProfile user={user} />;
  }

  return <StudentProfile user={user} />;
}
