"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Timer } from "lucide-react";
import axios from "axios";
import api from "@/lib/api";
import { usePomodoroStreak } from "@/lib/hooks/usePomodoroStreak";

const DEFAULT_DURATION = 25 * 60;

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export default function PomodoroWidget() {
  const queryClient = useQueryClient();
  const { data: streak } = usePomodoroStreak();

  const [isOpen, setIsOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_DURATION);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [result, setResult] = useState<{ xpAwarded: number } | null>(null);
  const [error, setError] = useState("");

  async function handleStart() {
    setError("");
    setResult(null);

    if (sessionId) {
      setIsRunning(true);
      return;
    }

    try {
      const res = await api.post("/pomodoro/start", { duration: 25 });
      setSessionId(res.data.data._id);
      setIsRunning(true);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Couldn't start session. Try again.");
      } else {
        setError("Couldn't start session. Try again.");
      }
    }
  }

  function handlePause() {
    setIsRunning(false);
  }

  function handleReset() {
    setIsRunning(false);
    setSecondsLeft(DEFAULT_DURATION);
    setSessionId(null);
    setResult(null);
    setError("");
  }

  async function handleComplete() {
    const currentSessionId = sessionId;
    if (!currentSessionId) return;

    try {
      const res = await api.post("/pomodoro/complete", { sessionId: currentSessionId });
      setResult({ xpAwarded: res.data.data.xpAwarded });
      queryClient.invalidateQueries({ queryKey: ["pomodoro-streak"] });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Session finished, but couldn't save it.");
      } else {
        setError("Session finished, but couldn't save it.");
      }
    } finally {
      setSessionId(null);
      setSecondsLeft(DEFAULT_DURATION);
    }
  }

  // Effect events: read the latest state from inside the interval without
  // making it a dependency of the effect.
  const readSecondsLeft = useEffectEvent(() => secondsLeft);
  const finish = useEffectEvent(() => {
    setIsRunning(false);
    handleComplete();
  });

  // Ticks the countdown while running; depends only on isRunning, so pausing
  // and resuming restart it from the current value. The tick that reaches zero
  // clears the interval itself before finishing, so a session completes
  // exactly once.
  useEffect(() => {
    if (!isRunning) return;
    let left = readSecondsLeft();
    const id = setInterval(() => {
      left = Math.max(0, left - 1);
      setSecondsLeft(left);
      if (left === 0) {
        clearInterval(id);
        finish();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning]);

  return (
    <>
      <button
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? "Close Pomodoro timer" : "Open Pomodoro timer"}
        aria-expanded={isOpen}
        className="fixed bottom-6 left-24 xl:left-72 z-50 w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg transition-transform hover:scale-105"
        style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}
      >
        {isOpen ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        ) : (
          <>
            <Timer size={22} />
            {!!streak?.pomodoroStreak && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-background border border-border text-[10px] font-bold text-white flex items-center justify-center">
                {streak.pomodoroStreak}
              </span>
            )}
          </>
        )}
      </button>

      <div
        role="dialog"
        aria-label="Pomodoro timer"
        aria-hidden={!isOpen}
        className={`fixed bottom-24 left-24 xl:left-72 z-50 w-[300px] max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden transition-all duration-300 origin-bottom-left ${
          isOpen
            ? "opacity-100 translate-y-0 scale-100"
            : "opacity-0 translate-y-4 scale-95 pointer-events-none"
        }`}
      >
        <div
          className="flex items-center justify-between px-4 py-3"
          style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}
        >
          <div className="flex items-center gap-2">
            <Timer size={18} className="text-white" />
            <span className="font-semibold text-white">Pomodoro</span>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            aria-label="Close Pomodoro timer"
            className="text-white/80 hover:text-white transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-5 flex flex-col items-center">
          <p className="text-4xl font-bold text-white font-mono tracking-wider mb-1">
            {formatTime(secondsLeft)}
          </p>
          <p className="text-xs text-text-muted mb-4">
            {streak?.pomodoroStreak ?? 0} session streak
          </p>

          {result && (
            <p className="text-xs text-[#A78BFA] bg-primary/10 border border-primary/30 rounded-lg px-3 py-2 mb-4 w-full text-center">
              Session complete! +{result.xpAwarded} XP
            </p>
          )}

          {error && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mb-4 w-full text-center">
              {error}
            </p>
          )}

          <div className="flex items-center gap-2 w-full">
            {!isRunning ? (
              <button
                onClick={handleStart}
                className="flex-1 py-2 rounded-lg font-semibold text-white text-sm hover:opacity-90 transition-all"
                style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}
              >
                {sessionId ? "Resume" : "Start"}
              </button>
            ) : (
              <button
                onClick={handlePause}
                className="flex-1 py-2 rounded-lg font-semibold text-white text-sm border border-border hover:border-primary transition-colors"
              >
                Pause
              </button>
            )}
            <button
              onClick={handleReset}
              className="flex-1 py-2 rounded-lg font-semibold text-sm text-text-muted border border-border hover:text-white hover:border-[#525252] transition-colors"
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
