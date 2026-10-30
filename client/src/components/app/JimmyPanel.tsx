"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, X } from "lucide-react";
import axios from "axios";
import api from "@/lib/api";
import { useJimmyContext } from "@/lib/jimmy-context";
import { useAcademy } from "@/lib/academy-context";
import { tutorName as getTutorName } from "@/lib/tutorName";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export default function JimmyPanel({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { context } = useJimmyContext();
  const tutorName = getTutorName(useAcademy());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    // `history` is everything before this turn — the backend appends
    // `message` as the final user turn itself.
    const history = messages;
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/ai/chat", {
        message: trimmed,
        context,
        history,
      });
      const reply = res.data.data.reply as string;
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            `${tutorName} is having trouble responding. Try again.`
        );
      } else {
        setError(`${tutorName} is having trouble responding. Try again.`);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-label={`${tutorName}, AI tutor chat`}
      aria-hidden={!isOpen}
      className={`fixed bottom-24 right-6 z-50 w-[400px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[calc(100vh-8rem)] rounded-3xl border border-border bg-surface shadow-2xl flex flex-col overflow-hidden transition-all duration-300 origin-bottom-right ${
        isOpen
          ? "opacity-100 translate-y-0 scale-100"
          : "opacity-0 translate-y-4 scale-95 pointer-events-none"
      }`}
    >
      {/* Header */}
      <div
        className="relative flex items-center justify-between px-5 py-4 shrink-0 overflow-hidden"
        style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}
      >
        <div className="relative flex items-center gap-3">
          <div className="grid w-9 h-9 place-items-center rounded-xl bg-white/15 border border-white/20"><Bot size={19} className="text-white" /></div>
          <div>
            <span className="font-bold text-white block leading-none">{tutorName}</span>
            <span className="text-[11px] text-white/75">Your learning companion</span>
          </div>
        </div>
        <button
          onClick={onClose}
          aria-label={`Close ${tutorName}`}
          className="relative grid w-8 h-8 place-items-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-5 space-y-4 bg-background/35">
        {messages.length === 0 && !loading && (
          <div className="mt-8 mx-auto max-w-[260px] text-center">
            <div className="mx-auto mb-4 grid w-12 h-12 place-items-center rounded-2xl bg-primary/10 text-primary"><Sparkles size={21} /></div>
            <p className="font-semibold text-white">What are you working on?</p>
            <p className="mt-2 text-sm leading-relaxed text-text-muted">Ask about this lesson, unpack a tricky concept, or plan your next step.</p>
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap shadow-sm ${
                m.role === "user"
                  ? "text-white"
                  : "bg-surface border border-border text-text rounded-tl-md"
              }`}
              style={
                m.role === "user"
                  ? { background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }
                  : undefined
              }
            >
              {m.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-surface border border-border rounded-2xl rounded-tl-md px-4 py-3 flex items-center gap-2">
              <Bot size={15} className="text-primary" />
              <span className="flex gap-1 items-center">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" />
              </span>
            </div>
          </div>
        )}
      </div>

      {error && (
        <p className="mx-4 mb-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 shrink-0">
          {error}
        </p>
      )}

      {/* Input */}
      <form onSubmit={handleSend} className="flex items-center gap-2 p-3 border-t border-border shrink-0 bg-surface">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask ${tutorName}...`}
          disabled={loading}
          className="flex-1 px-4 py-2.5 rounded-xl bg-background border border-border text-white text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-50 transition-shadow"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send message"
          className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center text-white disabled:opacity-40 transition-all hover:scale-105"
          style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}
        >
          <Send size={17} />
        </button>
      </form>
    </div>
  );
}
