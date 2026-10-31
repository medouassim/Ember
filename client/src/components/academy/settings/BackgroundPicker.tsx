"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import axios from "axios";
import api from "@/lib/api";
import type { Academy, AcademyHeroBackground, AcademyTheme, HeroBackgroundKind } from "@/types/Academy";
import { cloudinaryImageUrl } from "@/lib/academyLanding";
import { BACKGROUND_PRESETS } from "../backgrounds/registry";
import { NeutralThumbnail } from "../backgrounds/NeutralBackground";

export const MAX_BACKGROUND_BYTES = 3 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export type BackgroundChoice = { kind: HeroBackgroundKind; presetId: string };

const FOCUS = "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-text";
const BUTTON =
  "px-4 py-2 rounded-xl text-sm font-semibold border border-border bg-background text-white transition-colors hover:bg-surface disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text";

function Option({
  name,
  value,
  checked,
  disabled,
  label,
  note,
  onSelect,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  disabled?: boolean;
  label: string;
  note?: string;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <label
      className={`group relative block rounded-2xl p-1.5 bg-background transition-shadow ${FOCUS} ${
        checked ? "ring-2 ring-primary" : "ring-1 ring-border"
      } ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:ring-text-muted"}`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={onSelect}
        className="sr-only"
      />
      <span className="relative block aspect-[16/10] overflow-hidden rounded-xl">{children}</span>
      <span className="mt-1.5 flex items-center justify-between gap-2 px-1 pb-0.5 text-xs">
        <span className={checked ? "font-semibold text-white" : "text-text-muted"}>{label}</span>
        {note && <span className="text-text-muted">{note}</span>}
      </span>
    </label>
  );
}

/**
 * The hero background: the neutral default, a ready preset (placeholders show
 * as disabled "Coming soon"), or the owner's own image. Uploading and removing
 * an image save right away; the choice itself is saved with the form.
 */
export default function BackgroundPicker({
  value,
  image,
  theme,
  onChange,
  onImageChange,
}: {
  value: BackgroundChoice;
  image: AcademyHeroBackground["image"];
  theme: AcademyTheme;
  onChange: (next: BackgroundChoice) => void;
  // Called with the saved academy after an upload or a removal.
  onImageChange: (academy: Academy) => void;
}) {
  const name = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"upload" | "remove" | null>(null);
  const [message, setMessage] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const imageThumb = image?.url ? cloudinaryImageUrl(image.url, 480) : null;

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setMessage(null);
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setMessage({ tone: "error", text: "Choose a JPG, PNG or WebP image." });
      return;
    }
    if (file.size > MAX_BACKGROUND_BYTES) {
      setMessage({ tone: "error", text: "The image must be 3 MB or smaller." });
      return;
    }
    setBusy("upload");
    try {
      const body = new FormData();
      body.append("image", file);
      const res = await api.post("/academies/settings/hero-background", body);
      onImageChange(res.data.data);
      setMessage({ tone: "ok", text: "Image uploaded. It's now your background." });
    } catch (err) {
      setMessage({
        tone: "error",
        text: axios.isAxiosError(err) ? err.response?.data?.message || "Upload failed. Please try again." : "Upload failed. Please try again.",
      });
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleRemove() {
    setMessage(null);
    setBusy("remove");
    try {
      const res = await api.delete("/academies/settings/hero-background");
      onImageChange(res.data.data);
      setMessage({ tone: "ok", text: "Image removed." });
    } catch (err) {
      setMessage({
        tone: "error",
        text: axios.isAxiosError(err) ? err.response?.data?.message || "Couldn't remove the image." : "Couldn't remove the image.",
      });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="sr-only">Background</legend>
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
          <Option
            name={name}
            value="default"
            checked={value.kind === "default"}
            label="Neutral default"
            onSelect={() => onChange({ kind: "default", presetId: "" })}
          >
            <NeutralThumbnail theme={theme} />
          </Option>
          {BACKGROUND_PRESETS.map((preset) => (
            <Option
              key={preset.id}
              name={name}
              value={preset.id}
              checked={value.kind === "preset" && value.presetId === preset.id}
              disabled={!preset.ready}
              label={preset.ready ? preset.name : "Coming soon"}
              onSelect={() => onChange({ kind: "preset", presetId: preset.id })}
            >
              <preset.Thumbnail theme={theme} />
            </Option>
          ))}
          <Option
            name={name}
            value="image"
            checked={value.kind === "image"}
            disabled={!imageThumb}
            label="Your image"
            note={imageThumb ? undefined : "Upload first"}
            onSelect={() => onChange({ kind: "image", presetId: "" })}
          >
            {imageThumb ? (
              // eslint-disable-next-line @next/next/no-img-element -- a Cloudinary thumbnail
              <img src={imageThumb} alt="" className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <span className="absolute inset-0 grid place-items-center bg-surface text-[11px] text-text-muted">No image yet</span>
            )}
          </Option>
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <button type="button" className={BUTTON} disabled={busy !== null} onClick={() => fileRef.current?.click()}>
          {busy === "upload" ? "Uploading..." : image?.url ? "Replace image" : "Upload image"}
        </button>
        {image?.url && (
          <button type="button" className={BUTTON} disabled={busy !== null} onClick={handleRemove}>
            {busy === "remove" ? "Removing..." : "Remove image"}
          </button>
        )}
        <p className="text-xs text-text-muted">JPG, PNG or WebP, up to 3 MB. Uploading or removing saves right away.</p>
      </div>
      <p
        role={message?.tone === "error" ? "alert" : "status"}
        className={`text-sm ${message?.tone === "error" ? "text-red-400" : "text-green-400"} ${message ? "" : "sr-only"}`}
      >
        {message?.text}
      </p>
    </div>
  );
}
