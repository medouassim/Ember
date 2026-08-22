"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import api from "@/lib/api";

type User = {
  username: string;
  role: "instructor" | "owner";
};

function useMyLessons() {
  return useQuery({
    queryKey: ["my-lessons"],
    queryFn: async () => {
      const res = await api.get("/instructor/lessons");
      return res.data.data;
    },
  });
}

export default function InstructorDashboard({ user }: { user: User }) {
  const params = useParams();
  const academySlug = params.academySlug as string;
  const { data: lessons, isLoading } = useMyLessons();

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-white mb-1">
        Welcome, {user.username} 🔥
      </h1>
      <p className="text-[#737373] mb-6 capitalize">{user.role}</p>

      <div className="grid grid-cols-2 gap-4 mb-8 max-w-md">
        <div className="p-4 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E]">
          <p className="text-2xl font-bold text-white">
            {isLoading ? "..." : lessons?.length || 0}
          </p>
          <p className="text-sm text-[#737373]">Lessons created</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Link
          href={`/academies/${academySlug}/app/instructor/lessons/new`}
          className="inline-block px-5 py-2.5 rounded-lg font-semibold text-white"
          style={{ background: "linear-gradient(135deg, #7C3AED, #E14011)" }}
        >
          + Create a Lesson
        </Link>
        <Link
          href={`/academies/${academySlug}/app/instructor/paths/new`}
          className="inline-block px-5 py-2.5 rounded-lg font-semibold text-white border border-[#2E2E2E] hover:border-[#7C3AED] transition-colors"
        >
          + Create New Path
        </Link>
      </div>
    </div>
  );
}