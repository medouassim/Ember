"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { saveToken } from "@/lib/auth";
import { isAxiosError} from "axios";
import { useAcademy } from "@/lib/academy-context";
import { academyInitial } from "@/lib/academyInitial";

export default function RegisterPage() {
  const router = useRouter();
  const params = useParams();
  const academySlug = params.academySlug as string;
  const academy = useAcademy();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/auth/register", {
        username,
        email,
        password,
        academySlug,
      });

      const { token } = res.data;
      saveToken(token);
      router.push(`/academies/${academySlug}/app/dashboard`);
    } catch (err) {
  if (isAxiosError(err)) {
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
    <main className="relative min-h-screen overflow-hidden bg-background flex items-center justify-center px-6 py-10">
      <div className="absolute -top-32 -right-24 h-80 w-80 rounded-full bg-primary/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
      <div className="relative w-full max-w-md rounded-3xl border border-border bg-surface/85 p-6 md:p-8 shadow-2xl backdrop-blur-xl">
        <div className="grid h-11 w-11 place-items-center rounded-2xl text-white font-bold mb-6" style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}>{academyInitial(academy.name)}</div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-3">Start your journey</p>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Join the academy.</h1>
        <p className="text-text-muted mb-8">
          Create your account to get started
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-sm font-medium text-text-muted block mb-2">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={3}
              className="w-full px-4 py-3 rounded-xl bg-background border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-shadow"
              placeholder="wassim"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-text-muted block mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-background border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-shadow"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-text-muted block mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              className="w-full px-4 py-3 rounded-xl bg-background border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-shadow"
              placeholder="••••••••"
            />
            <p className="text-xs text-text-muted mt-2">
              Min 8 characters, with uppercase, lowercase, number & symbol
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
            className="w-full py-3 rounded-xl font-semibold text-white transition-all hover:-translate-y-0.5 hover:opacity-90 disabled:opacity-50 disabled:hover:translate-y-0"
            style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-center text-sm text-text-muted mt-7">
          Already have an account?{" "}
          <Link href={`/academies/${academySlug}/login`} className="font-semibold text-primary hover:text-white transition-colors">Log in</Link>
        </p>
      </div>
    </main>
  );
}
