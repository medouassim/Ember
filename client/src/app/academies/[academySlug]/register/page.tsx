"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import api from "@/lib/api";
import { saveToken } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();
  const params = useParams();
  const academySlug = params.academySlug as string;

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"student" | "instructor">("student");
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
        role,
      });

      const { token } = res.data;
      saveToken(token);
      router.push(`/academies/${academySlug}/app/dashboard`);
    } catch (err) {
      if (api.isAxiosError?.(err) || (err as unknown)?.isAxiosError) {
        setError(
          (err as unknown).response?.data?.message ||
            (err as unknown).response?.data?.error ||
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
    <main className="min-h-screen bg-[#0D0D0D] flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-bold text-white mb-2 text-center">
          Join the journey
        </h1>
        <p className="text-[#737373] text-center mb-8">
          Create your account to get started
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-[#737373] block mb-1.5">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={3}
              className="w-full px-4 py-2.5 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] text-white focus:outline-none focus:border-[#7C3AED] transition-colors"
              placeholder="wassim"
            />
          </div>

          <div>
            <label className="text-sm text-[#737373] block mb-1.5">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] text-white focus:outline-none focus:border-[#7C3AED] transition-colors"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="text-sm text-[#737373] block mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              className="w-full px-4 py-2.5 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] text-white focus:outline-none focus:border-[#7C3AED] transition-colors"
              placeholder="••••••••"
            />
            <p className="text-xs text-[#525252] mt-1">
              Min 8 characters, with uppercase, lowercase, number & symbol
            </p>
          </div>

          <div>
            <label className="text-sm text-[#737373] block mb-2">
              I am a...
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole("student")}
                className={`py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                  role === "student"
                    ? "bg-[#7C3AED]/20 border-[#7C3AED] text-white"
                    : "bg-[#1A1A1A] border-[#2E2E2E] text-[#737373]"
                }`}
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => setRole("instructor")}
                className={`py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                  role === "instructor"
                    ? "bg-[#7C3AED]/20 border-[#7C3AED] text-white"
                    : "bg-[#1A1A1A] border-[#2E2E2E] text-[#737373]"
                }`}
              >
                Instructor
              </button>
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
            className="w-full py-2.5 rounded-lg font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50"
            style={{ background: "linear-gradient(135deg, #7C3AED, #E14011)" }}
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-center text-sm text-[#737373] mt-6">
          Already have an account?{" "}
          
           <a href={`/academies/${academySlug}/login`}
            className="text-[#A78BFA] hover:underline"
          >
            Log in
          </a>
        </p>
      </div>
    </main>
  );
}