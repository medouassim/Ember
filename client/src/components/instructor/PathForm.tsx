"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import axios from "axios";
import { PATHS_KEY, type Path } from "@/lib/hooks/usePaths";
import { HERO_ICON_CATEGORIES, heroIconLabel } from "@/components/academy/icons/iconAllowlist";
import LazyHeroIcon from "@/components/academy/icons/LazyHeroIcon";

type PathFormData = {
  name: string;
  slug: string;
  description: string;
  accentColor: string;
  goldColor: string;
  lightColor: string;
  // Comma-separated in the input; sent as an array.
  tags: string;
  // Optional: a short line on the card and its watermark icon ("" = none).
  label: string;
  icon: string;
};

const MAX_TAGS = 8;

function parseTags(raw: string): string[] {
  return [...new Set(raw.split(",").map((t) => t.trim()).filter(Boolean))];
}

// Passing `path` switches to edit mode: PUT /paths/:id, slug read-only
// (the server never changes a path's slug).
export default function PathForm({ path }: { path?: Path } = {}) {
  const router = useRouter();
  const params = useParams();
  const queryClient = useQueryClient();
  const academySlug = params.academySlug as string;
  const isEdit = path !== undefined;

  const [formData, setFormData] = useState<PathFormData>({
    name: path?.name ?? "",
    slug: path?.slug ?? "",
    description: path?.description ?? "",
    accentColor: path?.accentColor ?? "#7C3AED",
    goldColor: path?.goldColor ?? "#1A1400",
    lightColor: path?.lightColor ?? "#4A3D00",
    tags: (path?.tags ?? []).join(", "),
    label: path?.label ?? "",
    icon: path?.icon ?? "",
  });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const tags = parseTags(formData.tags);

  function handleChange(field: keyof PathFormData, value: string): void {
    setSaved(false);
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaved(false);

    if (tags.length > MAX_TAGS) {
      setError(`You can add up to ${MAX_TAGS} tags.`);
      return;
    }
    if (tags.some((t) => t.length > 30)) {
      setError("Each tag can be at most 30 characters.");
      return;
    }

    setLoading(true);
    try {
      const { slug, ...rest } = formData;
      if (path) {
        // Slug is fixed once created; the server ignores it on update.
        await api.put(`/paths/${path._id}`, { ...rest, tags });
        queryClient.invalidateQueries({ queryKey: PATHS_KEY });
        setSaved(true);
      } else {
        const res = await api.post("/paths", { ...rest, slug, tags });
        queryClient.invalidateQueries({ queryKey: PATHS_KEY });
        // Straight into the editor to add floors and lessons.
        router.push(`/academies/${academySlug}/app/instructor/paths/${res.data.data._id}/edit`);
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.error ||
            err.response?.data?.message ||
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
      className="space-y-5 max-w-lg rounded-xl border border-border bg-surface p-6"
      style={{ boxShadow: "0 8px 30px rgba(0, 0, 0, 0.25)" }}
    >
      <div>
        <label className="text-sm text-text-muted block mb-1.5">
          Path Name
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => handleChange("name", e.target.value)}
          required
          minLength={2}
          className="w-full px-4 py-2.5 rounded-lg bg-surface border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
          placeholder="Mobile dev"
        />
      </div>

      <div>
        <label className="text-sm text-text-muted block mb-1.5">
          Slug
        </label>
        <input
          type="text"
          value={formData.slug}
          onChange={(e) => handleChange("slug", e.target.value)}
          required
          minLength={2}
          pattern="[a-z0-9\-]+"
          readOnly={isEdit}
          className="w-full px-4 py-2.5 rounded-lg bg-surface border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors read-only:opacity-60 read-only:cursor-not-allowed"
          placeholder="mobile-dev"
        />
        <p className="text-xs text-text-muted mt-1">
          {isEdit ? "The slug can't be changed after a path is created." : "Lowercase letters, numbers and hyphens only."}
        </p>
      </div>

      <div>
        <label className="text-sm text-text-muted block mb-1.5">
          Description
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => handleChange("description", e.target.value)}
          required
          rows={4}
          className="w-full px-4 py-2.5 rounded-lg bg-surface border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors resize-y"
          placeholder="Build apps for iOS and Android"
        />
      </div>

      <div>
        <label className="text-sm text-text-muted block mb-1.5">
          Tags
        </label>
        <input
          type="text"
          value={formData.tags}
          onChange={(e) => handleChange("tags", e.target.value)}
          className="w-full px-4 py-2.5 rounded-lg bg-surface border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
          placeholder="HTML, CSS, JavaScript"
        />
        <p className="text-xs text-text-muted mt-1">
          Separate with commas. Up to {MAX_TAGS}, shown on the path card.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="path-card-label" className="text-sm text-text-muted block mb-1.5">
            Card label <span className="text-xs">(optional)</span>
          </label>
          <input
            id="path-card-label"
            type="text"
            value={formData.label}
            onChange={(e) => handleChange("label", e.target.value)}
            maxLength={40}
            className="w-full px-4 py-2.5 rounded-lg bg-surface border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
            placeholder="Beginner friendly"
          />
        </div>
        <div>
          <label htmlFor="path-card-icon" className="text-sm text-text-muted block mb-1.5">
            Card icon <span className="text-xs">(optional)</span>
          </label>
          <div className="flex items-center gap-2">
            <select
              id="path-card-icon"
              value={formData.icon}
              onChange={(e) => handleChange("icon", e.target.value)}
              className="min-w-0 flex-1 px-3 py-2.5 rounded-lg bg-surface border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
            >
              <option value="">None</option>
              {HERO_ICON_CATEGORIES.map((category) => (
                <optgroup key={category.id} label={category.label}>
                  {category.names.map((name) => (
                    <option key={name} value={name}>
                      {heroIconLabel(name)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-border text-text-muted" aria-hidden="true">
              {formData.icon && <LazyHeroIcon name={formData.icon} size={20} />}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="text-sm text-text-muted block mb-1.5">
            Accent Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={formData.accentColor}
              onChange={(e) => handleChange("accentColor", e.target.value)}
              className="h-10 w-10 shrink-0 rounded-lg bg-surface border border-border cursor-pointer"
            />
            <input
              type="text"
              value={formData.accentColor}
              onChange={(e) => handleChange("accentColor", e.target.value)}
              required
              pattern="^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$"
              className="w-full px-3 py-2.5 rounded-lg bg-surface border border-border text-white text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="text-sm text-text-muted block mb-1.5">
            Gold Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={formData.goldColor}
              onChange={(e) => handleChange("goldColor", e.target.value)}
              className="h-10 w-10 shrink-0 rounded-lg bg-surface border border-border cursor-pointer"
            />
            <input
              type="text"
              value={formData.goldColor}
              onChange={(e) => handleChange("goldColor", e.target.value)}
              required
              pattern="^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$"
              className="w-full px-3 py-2.5 rounded-lg bg-surface border border-border text-white text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="text-sm text-text-muted block mb-1.5">
            Light Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={formData.lightColor}
              onChange={(e) => handleChange("lightColor", e.target.value)}
              className="h-10 w-10 shrink-0 rounded-lg bg-surface border border-border cursor-pointer"
            />
            <input
              type="text"
              value={formData.lightColor}
              onChange={(e) => handleChange("lightColor", e.target.value)}
              required
              pattern="^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$"
              className="w-full px-3 py-2.5 rounded-lg bg-surface border border-border text-white text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="text-sm text-text-muted block mb-1.5">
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
      {saved && (
        <p role="status" className="text-sm text-success">
          Details saved.
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="px-6 py-2.5 rounded-lg font-semibold text-white transition-all hover:opacity-90 hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100"
        style={{
          background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))",
          boxShadow: "0 4px 20px color-mix(in srgb, var(--color-primary) 25%, transparent)",
        }}
      >
        {isEdit
          ? loading ? "Saving..." : "Save details"
          : loading ? "Creating..." : "Create Path"}
      </button>
    </form>
  );
}
