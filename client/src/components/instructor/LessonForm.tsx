"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import api from "@/lib/api";
import axios from "axios";
import { usePaths } from "@/lib/hooks/usePaths";
import { useAuth } from "@/lib/auth-context";

type LessonFormData = {
  title: string;
  floor: number;
  order: number;
  type: "theory" | "quiz" | "challenge";
  pathId: string;
  mdxSlug: string;
  content: string;
};

export default function LessonForm() {
  const router = useRouter();
  const params = useParams();
  const academySlug = params.academySlug as string;
  const { user } = useAuth();
  const { data: paths } = usePaths();

  // Instructors may only add lessons to paths they personally created; the
  // owner can add lessons to any path in the academy. The backend enforces
  // this too — filtering here is just so instructors aren't offered paths
  // they'd immediately get a 403 trying to use.
  const isOwner = user?.role === "owner";
  const visiblePaths = isOwner
    ? paths
    : paths?.filter((path) => path.createdBy === user?._id);

  const [formData, setFormData] = useState<LessonFormData>({
    title: "",
    floor: 0,
    order: 1,
    type: "theory",
    pathId: "",
    mdxSlug: "",
    content: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Falls back to the first available path until the instructor picks one explicitly
  const selectedPathId = formData.pathId || visiblePaths?.[0]?._id || "";

  function handleChange(
    field: keyof LessonFormData,
    value: string | number
  ): void {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/instructor/lessons", { ...formData, pathId: selectedPathId });
      router.push(`/academies/${academySlug}/app/instructor/lessons`);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            "Something went wrong. Try again."
        );
      } else {
        setError("Something went wrong. Try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 max-w-lg rounded-xl border border-[#2E2E2E] bg-[#1A1A1A] p-6"
      style={{ boxShadow: "0 8px 30px rgba(0, 0, 0, 0.25)" }}
    >
      <div>
        <label className="text-sm text-[#737373] block mb-1.5">
          Lesson Title
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => handleChange("title", e.target.value)}
          required
          minLength={3}
          className="w-full px-4 py-2.5 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] text-white focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 transition-colors"
          placeholder="What is HTML?"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm text-[#737373] block mb-1.5">
            Floor
          </label>
          <input
            type="number"
            value={formData.floor}
            onChange={(e) => handleChange("floor", parseInt(e.target.value))}
            required
            min={0}
            className="w-full px-4 py-2.5 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] text-white focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 transition-colors"
          />
        </div>

        <div>
          <label className="text-sm text-[#737373] block mb-1.5">
            Order
          </label>
          <input
            type="number"
            value={formData.order}
            onChange={(e) => handleChange("order", parseInt(e.target.value))}
            required
            min={1}
            className="w-full px-4 py-2.5 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] text-white focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 transition-colors"
          />
        </div>
      </div>

      <div>
        <label className="text-sm text-[#737373] block mb-1.5">
          Type
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(["theory", "quiz", "challenge"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => handleChange("type", t)}
              className={`py-2 rounded-lg text-sm font-medium border capitalize transition-colors ${
                formData.type === t
                  ? "bg-[#7C3AED]/20 border-[#7C3AED] text-white"
                  : "bg-[#161616] border-[#2E2E2E] text-[#737373] hover:border-[#525252] hover:text-[#D4D4D4]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm text-[#737373] block mb-1.5">
          Path
        </label>
        <select
          value={selectedPathId}
          onChange={(e) => handleChange("pathId", e.target.value)}
          required
          className="w-full px-4 py-2.5 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] text-white focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 transition-colors"
        >
          {!paths && <option value="">Loading paths...</option>}
          {paths && !visiblePaths?.length && (
            <option value="">You haven&apos;t created any paths yet</option>
          )}
          {visiblePaths?.map((path) => (
            <option key={path._id} value={path._id}>
              {path.name}
            </option>
          ))}
        </select>
        <p className="text-xs text-[#525252] mt-1.5">
          {isOwner
            ? "Showing all paths — you're the academy owner."
            : "Showing only paths you created."}
        </p>
      </div>

      <div>
        <label className="text-sm text-[#737373] block mb-1.5">
          MDX Slug
        </label>
        <input
          type="text"
          value={formData.mdxSlug}
          onChange={(e) => handleChange("mdxSlug", e.target.value)}
          required
          className="w-full px-4 py-2.5 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] text-white focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 transition-colors"
          placeholder="frontend/floor-0/04-my-new-lesson"
        />
      </div>

      <div>
        <label className="text-sm text-[#737373] block mb-1.5">
          Content
        </label>
        <textarea
          value={formData.content}
          onChange={(e) => handleChange("content", e.target.value)}
          required={formData.type === "theory"}
          rows={8}
          className="w-full px-4 py-2.5 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] text-white focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 transition-colors resize-y"
          placeholder="Write the lesson content here..."
        />
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="px-6 py-2.5 rounded-lg font-semibold text-white transition-all hover:opacity-90 hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100"
        style={{
          background: "linear-gradient(135deg, #7C3AED, #E14011)",
          boxShadow: "0 4px 20px rgba(124, 58, 237, 0.25)",
        }}
      >
        {loading ? "Creating..." : "Create Lesson"}
      </button>
    </form>
  );
}