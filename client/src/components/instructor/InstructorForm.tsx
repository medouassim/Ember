"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import api from "@/lib/api";
import axios from "axios";

type CreatedInstructor = {
  username: string;
  email: string;
};

type FormData = {
  username: string;
  email: string;
  password: string;
};

export default function InstructorForm() {
  const [formData, setFormData] = useState<FormData>({
    username: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState<CreatedInstructor | null>(null);
  const [savedPassword, setSavedPassword] = useState("");
  const [copied, setCopied] = useState(false);

  function handleChange(field: keyof FormData, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/instructor/create-instructor", formData);
      const instructor = res.data.data as CreatedInstructor;
      setSavedPassword(formData.password);
      setCreated(instructor);
      setFormData({ username: "", email: "", password: "" });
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

  async function handleCopy() {
    if (!created) return;

    const text = [
      `Email: ${created.email}`,
      `Username: ${created.username}`,
      `Password: ${savedPassword}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Credentials remain visible on screen if clipboard fails.
    }
  }

  function handleCreateAnother() {
    setCreated(null);
    setSavedPassword("");
    setCopied(false);
    setError("");
  }

  if (created) {
    return (
      <div className="max-w-lg rounded-xl border border-border bg-surface p-6 space-y-5">
        <div>
          <p className="text-sm text-green-400 font-medium mb-1">
            Instructor account created
          </p>
          <p className="text-text-muted text-sm">
            Share these login details with {created.username}. They can sign in
            at the academy login page.
          </p>
        </div>

        <div className="rounded-lg border border-border bg-background px-4 py-3 space-y-2">
          <CredentialRow label="Email" value={created.email} />
          <CredentialRow label="Username" value={created.username} />
          <CredentialRow label="Password" value={savedPassword} />
        </div>

        <p className="text-xs text-[#525252]">
          Save these credentials now — the password cannot be retrieved later.
        </p>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold text-sm border border-border text-white hover:border-primary transition-colors"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? "Copied" : "Copy credentials"}
          </button>
          <button
            type="button"
            onClick={handleCreateAnother}
            className="flex-1 py-2.5 rounded-lg font-semibold text-white transition-all hover:opacity-90"
            style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}
          >
            Invite another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 max-w-lg rounded-xl border border-border bg-surface p-6"
    >
      <div>
        <label className="text-sm text-text-muted block mb-1.5">Username</label>
        <input
          type="text"
          value={formData.username}
          onChange={(e) => handleChange("username", e.target.value)}
          required
          minLength={3}
          pattern="[a-zA-Z0-9_-]+"
          className="w-full px-4 py-2.5 rounded-lg bg-surface border border-border text-white focus:outline-none focus:border-primary transition-colors"
          placeholder="sensei_naruto"
        />
        <p className="text-xs text-[#525252] mt-1">
          Letters, numbers, underscores, and hyphens only.
        </p>
      </div>

      <div>
        <label className="text-sm text-text-muted block mb-1.5">Email</label>
        <input
          type="email"
          value={formData.email}
          onChange={(e) => handleChange("email", e.target.value)}
          required
          className="w-full px-4 py-2.5 rounded-lg bg-surface border border-border text-white focus:outline-none focus:border-primary transition-colors"
          placeholder="instructor@example.com"
        />
      </div>

      <div>
        <label className="text-sm text-text-muted block mb-1.5">
          Temporary password
        </label>
        <input
          type="text"
          value={formData.password}
          onChange={(e) => handleChange("password", e.target.value)}
          required
          minLength={8}
          className="w-full px-4 py-2.5 rounded-lg bg-surface border border-border text-white focus:outline-none focus:border-primary transition-colors"
          placeholder="Sensei!1234"
        />
        <p className="text-xs text-[#525252] mt-1">
          Min 8 characters, with uppercase, lowercase, number & symbol. Share
          this with the instructor — they can change it later.
        </p>
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="px-6 py-2.5 rounded-lg font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50"
        style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}
      >
        {loading ? "Creating..." : "Create instructor account"}
      </button>
    </form>
  );
}

function CredentialRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <span className="text-xs text-text-muted shrink-0">{label}</span>
      <code className="text-sm text-white font-mono truncate">{value}</code>
    </div>
  );
}
