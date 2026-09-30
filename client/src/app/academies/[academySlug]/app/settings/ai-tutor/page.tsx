"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { ArrowLeft, Bot, Check, Sparkles } from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type {
  AiTutorFormality,
  AiTutorHumor,
  AiTutorTone,
} from "@/types/Academy";

const MAX_DESCRIPTION = 500;

// Defaults live in the Mongoose schema; mirrored here so the form has something
// sensible to show before the fetch resolves.
const TONE_OPTIONS: { value: AiTutorTone; label: string; description: string }[] = [
  { value: "encouraging", label: "Encouraging", description: "Warm and motivating" },
  { value: "casual", label: "Casual", description: "Relaxed and conversational" },
  { value: "funny", label: "Funny", description: "Playful and light-hearted" },
  { value: "formal", label: "Formal", description: "Precise and measured" },
  { value: "strict", label: "Strict", description: "Direct, no hand-holding" },
];

const FORMALITY_OPTIONS: { value: AiTutorFormality; label: string; description: string }[] = [
  { value: "friendly", label: "Friendly", description: "Everyday language" },
  { value: "professional", label: "Professional", description: "Polished and businesslike" },
  { value: "very_casual", label: "Very casual", description: "Talks like a peer" },
];

const HUMOR_OPTIONS: { value: AiTutorHumor; label: string; description: string }[] = [
  { value: "occasional", label: "Occasional", description: "A light touch now and then" },
  { value: "none", label: "None", description: "Keeps it straight" },
  { value: "frequent", label: "Frequent", description: "Jokes throughout" },
];

function OptionGroup<T extends string>({
  label,
  hint,
  options,
  value,
  onChange,
  disabled,
}: {
  label: string;
  hint: string;
  options: { value: T; label: string; description: string }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  return (
    <div>
      <p className="text-sm font-medium text-text-muted">{label}</p>
      <p className="mt-1 mb-3 text-xs text-text-muted">{hint}</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              disabled={disabled}
              aria-pressed={selected}
              className={`rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 ${
                selected
                  ? "border-primary bg-primary/10 ring-1 ring-primary/25"
                  : "border-border bg-background hover:border-primary/40"
              }`}
            >
              <span className={`block text-sm font-semibold ${selected ? "text-white" : "text-text-muted"}`}>
                {option.label}
              </span>
              <span className="mt-1 block text-xs text-text-muted">{option.description}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function AiTutorSettingsPage() {
  const params = useParams();
  const router = useRouter();
  const academySlug = params.academySlug as string;
  const { user, loading: authLoading } = useAuth();

  const [name, setName] = useState("Tutor");
  const [tone, setTone] = useState<AiTutorTone>("encouraging");
  const [formality, setFormality] = useState<AiTutorFormality>("friendly");
  const [humor, setHumor] = useState<AiTutorHumor>("occasional");
  const [description, setDescription] = useState("");
  const [configured, setConfigured] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Settings are owner-only on the server; redirect rather than showing a form
  // that would 403 on save.
  useEffect(() => {
    if (!authLoading && user && user.role !== "owner") {
      router.push(`/academies/${academySlug}/app/dashboard`);
    }
  }, [authLoading, user, academySlug, router]);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await api.get(`/academies/${academySlug}`);
        const academy = res.data.data;

        setName(academy.aiTutorName ?? "Tutor");
        setTone(academy.aiTutorTone ?? "encouraging");
        setFormality(academy.aiTutorFormality ?? "friendly");
        setHumor(academy.aiTutorHumor ?? "occasional");
        setDescription(academy.aiTutorCustomDescription ?? "");
        setConfigured(Boolean(academy.aiTutorConfigured));
      } catch (err) {
        if (axios.isAxiosError(err)) {
          setError(err.response?.data?.message || "Failed to load AI tutor settings");
        } else {
          setError("Failed to load AI tutor settings");
        }
      } finally {
        setLoading(false);
      }
    }
    fetchSettings();
  }, [academySlug]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess(false);

    try {
      // aiTutorConfigured is derived on the server from these fields being sent.
      await api.put("/academies/settings", {
        aiTutorName: name.trim(),
        aiTutorTone: tone,
        aiTutorFormality: formality,
        aiTutorHumor: humor,
        aiTutorCustomDescription: description,
      });
      setConfigured(true);
      setSuccess(true);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.error ||
            err.response?.data?.message ||
            "Failed to save AI tutor settings"
        );
      } else {
        setError("Failed to save AI tutor settings");
      }
    } finally {
      setSaving(false);
    }
  }

  if (authLoading || loading) {
    return <p className="p-8 text-text-muted">Loading AI tutor settings...</p>;
  }

  if (user && user.role !== "owner") return null;

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto">
      <Link
        href={`/academies/${academySlug}/app/settings`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-text-muted transition-colors hover:text-white mb-6"
      >
        <ArrowLeft size={15} /> Back to settings
      </Link>

      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-3">Owner workspace</p>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">AI tutor</h1>
        <p className="mt-2 text-text-muted">
          Give your academy&apos;s tutor a name and a personality — no code required.
        </p>
      </header>

      <section className="relative overflow-hidden rounded-3xl border border-primary/25 bg-surface p-6 flex flex-wrap items-center gap-4 mb-6">
        <div className="absolute -right-10 -top-12 h-44 w-44 rounded-full bg-primary/15 blur-3xl pointer-events-none" />
        <div className="relative grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary shrink-0">
          <Bot size={22} />
        </div>
        <div className="relative min-w-0">
          <p className="text-xs uppercase tracking-[0.16em] font-semibold text-primary">Status</p>
          <p className="mt-1 text-lg font-bold text-white">
            {configured ? `${name || "Your tutor"} is configured` : "Using the generic default tutor"}
          </p>
          <p className="mt-1 text-sm text-text-muted">
            {configured
              ? "Learners meet this personality when they open the tutor."
              : "Save once to give your academy its own tutor personality."}
          </p>
        </div>
      </section>

      <form onSubmit={handleSave} className="space-y-6">
        <section className="rounded-3xl border border-border bg-surface/70 p-5 md:p-6">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-white">Identity</h2>
            <p className="mt-1 text-sm text-text-muted">What your learners call the tutor.</p>
          </div>
          <label className="block text-sm font-medium text-text-muted mb-2">Tutor&apos;s name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            placeholder="Tutor"
            disabled={saving}
            className="w-full px-4 py-3 rounded-xl bg-background border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-shadow disabled:opacity-50"
          />
        </section>

        <section className="rounded-3xl border border-border bg-surface/70 p-5 md:p-6 space-y-7">
          <div>
            <h2 className="text-lg font-bold text-white">Personality</h2>
            <p className="mt-1 text-sm text-text-muted">How the tutor speaks to your learners.</p>
          </div>

          <OptionGroup
            label="Tone"
            hint="The overall attitude behind every reply."
            options={TONE_OPTIONS}
            value={tone}
            onChange={setTone}
            disabled={saving}
          />
          <OptionGroup
            label="Formality"
            hint="How buttoned-up the language should be."
            options={FORMALITY_OPTIONS}
            value={formality}
            onChange={setFormality}
            disabled={saving}
          />
          <OptionGroup
            label="Humor level"
            hint="How often the tutor reaches for a joke."
            options={HUMOR_OPTIONS}
            value={humor}
            onChange={setHumor}
            disabled={saving}
          />
        </section>

        <section className="rounded-3xl border border-border bg-surface/70 p-5 md:p-6">
          <div className="mb-5">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <Sparkles size={17} className="text-primary" /> Custom personality
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              Optional. Anything specific about how your tutor should behave — a backstory,
              phrases to use, subjects to avoid.
            </p>
          </div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-text-muted">Description</label>
            <span className={`text-xs ${description.length > MAX_DESCRIPTION ? "text-red-400" : "text-text-muted"}`}>
              {description.length}/{MAX_DESCRIPTION}
            </span>
          </div>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            disabled={saving}
            placeholder="e.g. Speaks like a patient senior engineer. Uses cooking analogies. Never gives away the answer outright."
            className="w-full px-4 py-3 rounded-xl bg-background border border-border text-white text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-shadow resize-y disabled:opacity-50"
          />
        </section>

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        {success && (
          <p className="text-sm text-green-400 bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-2">
            AI tutor settings saved.
          </p>
        )}

        <button
          type="submit"
          disabled={saving || !name.trim() || description.length > MAX_DESCRIPTION}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0"
          style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}
        >
          <Check size={16} /> {saving ? "Saving..." : "Save AI tutor"}
        </button>
      </form>
    </div>
  );
}
