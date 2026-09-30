"use client";

import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import InstructorForm from "@/components/instructor/InstructorForm";

export default function InviteInstructorPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const academySlug = params.academySlug as string;

  useEffect(() => {
    if (!loading && user && user.role !== "owner") {
      router.push(`/academies/${academySlug}/app/dashboard`);
    }
  }, [loading, user, academySlug, router]);

  if (loading || !user) {
    return <p className="p-8 text-text-muted">Loading...</p>;
  }

  if (user.role !== "owner") {
    return null;
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-white mb-2">Invite Instructor</h1>
      <p className="text-text-muted mb-6 max-w-lg">
        Create an instructor account for your academy. Instructors can create
        paths and lessons, but cannot invite other instructors.
      </p>
      <InstructorForm />
    </div>
  );
}
