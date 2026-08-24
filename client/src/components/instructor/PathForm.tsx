"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import axios from "axios";

type PathFormData = {
  name: string;
  slug: string;
  description: string;
  accentColor: string;
  goldColor: string;
  lightColor: string;
};

export default function PathForm() {
  const router = useRouter();
  const params = useParams();
  const queryClient = useQueryClient();
  const academySlug = params.academySlug as string;

  const [formData, setFormData] = useState<PathFormData>({
    name: "",
    slug: "",
    description: "",
    accentColor: "#7C3AED",
    goldColor: "#1A1400",
    lightColor: "#4A3D00",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(field: keyof PathFormData, value: string): void {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/paths", formData);
      queryClient.invalidateQueries({ queryKey: ["paths"] });
      router.push(`/academies/${academySlug}/app/instructor/lessons/new`);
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
          Path Name
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => handleChange("name", e.target.value)}
          required
          minLength={2}
          className="w-full px-4 py-2.5 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] text-white focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 transition-colors"
          placeholder="Mobile dev"
        />
      </div>

      <div>
        <label className="text-sm text-[#737373] block mb-1.5">
          Slug
        </label>
        <input
          type="text"
          value={formData.slug}
          onChange={(e) => handleChange("slug", e.target.value)}
          required
          minLength={2}
          pattern="[a-z0-9\-]+"
          className="w-full px-4 py-2.5 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] text-white focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 transition-colors"
          placeholder="mobile-dev"
        />
        <p className="text-xs text-[#737373] mt-1">
          Lowercase letters, numbers and hyphens only.
        </p>
      </div>

      <div>
        <label className="text-sm text-[#737373] block mb-1.5">
          Description
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => handleChange("description", e.target.value)}
          required
          rows={4}
          className="w-full px-4 py-2.5 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] text-white focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 transition-colors resize-y"
          placeholder="Build apps for iOS and Android"
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="text-sm text-[#737373] block mb-1.5">
            Accent Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={formData.accentColor}
              onChange={(e) => handleChange("accentColor", e.target.value)}
              className="h-10 w-10 shrink-0 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] cursor-pointer"
            />
            <input
              type="text"
              value={formData.accentColor}
              onChange={(e) => handleChange("accentColor", e.target.value)}
              required
              pattern="^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$"
              className="w-full px-3 py-2.5 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] text-white text-sm focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="text-sm text-[#737373] block mb-1.5">
            Gold Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={formData.goldColor}
              onChange={(e) => handleChange("goldColor", e.target.value)}
              className="h-10 w-10 shrink-0 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] cursor-pointer"
            />
            <input
              type="text"
              value={formData.goldColor}
              onChange={(e) => handleChange("goldColor", e.target.value)}
              required
              pattern="^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$"
              className="w-full px-3 py-2.5 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] text-white text-sm focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="text-sm text-[#737373] block mb-1.5">
            Light Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={formData.lightColor}
              onChange={(e) => handleChange("lightColor", e.target.value)}
              className="h-10 w-10 shrink-0 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] cursor-pointer"
            />
            <input
              type="text"
              value={formData.lightColor}
              onChange={(e) => handleChange("lightColor", e.target.value)}
              required
              pattern="^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$"
              className="w-full px-3 py-2.5 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] text-white text-sm focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 transition-colors"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="text-sm text-[#737373] block mb-1.5">
          Preview
        </label>
        <div
          className="relative overflow-hidden rounded-xl p-5 transition-colors"
          style={{
            background: formData.accentColor,
            border: `2px solid ${formData.goldColor}`,
          }}
        >
          <span
            className="inline-block text-xs font-medium px-3 py-1 rounded-full mb-3"
            style={{ background: formData.goldColor, color: formData.accentColor }}
          >
            {formData.name || "Path Name"}
          </span>
          <p
            className="text-2xl font-bold"
            style={{ color: formData.goldColor }}
          >
            {formData.description || "Path description goes here"}
          </p>
        </div>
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
        {loading ? "Creating..." : "Create Path"}
      </button>
    </form>
  );
}
