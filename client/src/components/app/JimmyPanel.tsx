"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import api from "@/lib/api";
import { useJimmyContext } from "@/lib/jimmy-context";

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
            "Jimmy's having trouble responding. Try again."
        );
      } else {
        setError("Jimmy's having trouble responding. Try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-label="Jimmy AI tutor chat"
      aria-hidden={!isOpen}
      className={`fixed bottom-24 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] h-[520px] max-h-[calc(100vh-8rem)] rounded-2xl border border-[#2E2E2E] bg-[#1A1A1A] shadow-2xl flex flex-col overflow-hidden transition-all duration-300 origin-bottom-right ${
        isOpen
          ? "opacity-100 translate-y-0 scale-100"
          : "opacity-0 translate-y-4 scale-95 pointer-events-none"
      }`}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 shrink-0"
        style={{ background: "linear-gradient(135deg, #7C3AED, #E14011)" }}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg leading-none">🔥</span>
          <span className="font-semibold text-white">Jimmy</span>
        </div>
        <button
          onClick={onClose}
          aria-label="Close Jimmy"
          className="text-white/80 hover:text-white transition-colors"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.length === 0 && !loading && (
          <p className="text-sm text-[#737373] text-center mt-8">
            Ask Jimmy anything.
          </p>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap ${
                m.role === "user"
                  ? "text-white"
                  : "bg-[#0D0D0D] border border-[#2E2E2E] text-[#F5F5F5]"
              }`}
              style={
                m.role === "user"
                  ? { background: "linear-gradient(135deg, #7C3AED, #E14011)" }
                  : undefined
              }
            >
              {m.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-[#0D0D0D] border border-[#2E2E2E] rounded-lg px-3 py-2.5 flex gap-1 items-center">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] animate-bounce [animation-delay:-0.3s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] animate-bounce [animation-delay:-0.15s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] animate-bounce" />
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
      <form onSubmit={handleSend} className="flex items-center gap-2 p-3 border-t border-[#2E2E2E] shrink-0">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Jimmy..."
          disabled={loading}
          className="flex-1 px-3 py-2 rounded-lg bg-[#0D0D0D] border border-[#2E2E2E] text-white text-sm focus:outline-none focus:border-[#7C3AED] disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send message"
          className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center text-white disabled:opacity-40 transition-opacity"
          style={{ background: "linear-gradient(135deg, #7C3AED, #E14011)" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
          </svg>
        </button>
      </form>
    </div>
  );
}
