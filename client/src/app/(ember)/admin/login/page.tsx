"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import platformAdminApi from "@/lib/platformAdminApi";
import { savePlatformAdminToken } from "@/lib/platformAdminAuth";
import {
  EMBER_BG,
  EMBER_BORDER,
  EMBER_DEEP,
  EMBER_GRADIENT,
  EMBER_SURFACE_DEEP,
  EMBER_TEXT_FAINT,
  EMBER_TEXT_MUTED,
} from "@/components/ember/emberTheme";
import EmberLogo from "@/components/ember/EmberLogo";

// Border colours are border-forge-* classes, which forge.css lets through the
// global `* { border-color }` rule, so the focus border shows. focus:outline-none
// is replaced by that border plus a 1px ring.
const FIELD_CLASS =
  "w-full px-4 py-2.5 rounded-lg bg-[#171310] border border-forge-line-2 text-white placeholder:text-[#6B6259] focus:outline-none focus:border-forge-heat-3 focus:shadow-[0_0_0_1px_var(--forge-heat-3)] transition-[border-color,box-shadow]";
const LABEL_CLASS = "text-sm text-[#9C9186] block mb-1.5";

export default function PlatformAdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await platformAdminApi.post("/admin/login", {
        email,
        password,
      });
      const { token } = res.data;

      savePlatformAdminToken(token);
      router.push("/admin");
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
    <main
      className="relative min-h-screen overflow-hidden flex items-center justify-center px-6 py-10"
      style={{ background: EMBER_BG }}
    >
      <div className="absolute -top-32 -left-24 h-80 w-80 rounded-full opacity-25 blur-3xl pointer-events-none" style={{ background: `radial-gradient(circle, ${EMBER_DEEP}, transparent 70%)` }} />
      <div className="absolute -bottom-32 -right-24 h-80 w-80 rounded-full opacity-15 blur-3xl pointer-events-none" style={{ background: `radial-gradient(circle, ${EMBER_DEEP}, transparent 70%)` }} />
      <div
        className="relative w-full max-w-md rounded-3xl border p-6 md:p-8 shadow-2xl backdrop-blur-xl"
        style={{ borderColor: EMBER_BORDER, background: `${EMBER_SURFACE_DEEP}ed` }}
      >
        <EmberLogo className="h-11 w-[29px] mb-6 drop-shadow-[0_0_12px_rgba(255,130,50,0.55)]" />
        <p
          className="text-[10px] font-mono tracking-widest uppercase mb-3"
          style={{ color: EMBER_TEXT_FAINT }}
        >
          Ember Platform
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          Admin login
        </h1>
        <p
          className="mb-8"
          style={{ color: EMBER_TEXT_MUTED }}
        >
          Internal access only
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className={LABEL_CLASS}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={FIELD_CLASS}
              placeholder="admin@ember.dev"
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className={FIELD_CLASS}
              placeholder="••••••••"
            />
          </div>

          {/* Inline border colour: globals.css overrides border colour classes */}
          {error && (
            <p
              className="text-sm text-red-400 bg-red-500/10 border rounded-lg px-3 py-2"
              style={{ borderColor: "color-mix(in oklab, var(--color-red-500) 20%, transparent)" }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-semibold text-black transition-all hover:-translate-y-0.5 hover:opacity-90 disabled:opacity-50 disabled:hover:translate-y-0"
            style={{ background: EMBER_GRADIENT }}
          >
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>
      </div>
    </main>
  );
}
