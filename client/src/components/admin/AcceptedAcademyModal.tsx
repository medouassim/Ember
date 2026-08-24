"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { AcceptInquiryResult } from "@/lib/hooks/useInquiries";
import {
  EMBER_AMBER,
  EMBER_BG,
  EMBER_BORDER,
  EMBER_GRADIENT,
  EMBER_SURFACE,
  EMBER_TEXT_FAINT,
  EMBER_TEXT_MUTED,
} from "@/app/components/landing/emberTheme";

function CredentialRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="text-xs shrink-0" style={{ color: EMBER_TEXT_FAINT }}>
        {label}
      </span>
      <code
        className="text-sm text-white font-mono px-2.5 py-1 rounded-md truncate"
        style={{ background: "rgba(255,255,255,0.06)" }}
      >
        {value}
      </code>
    </div>
  );
}

export default function AcceptedAcademyModal({
  result,
  onClose,
}: {
  result: AcceptInquiryResult;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const text = [
      `Academy: ${result.academy.name} (${result.academy.slug})`,
      `Login email: ${result.owner.email}`,
      `Username: ${result.owner.username}`,
      `Temporary password: ${result.owner.temporaryPassword}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API can fail silently (permissions, insecure context) —
      // the credentials are still visible on screen either way.
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-6"
      style={{ background: "rgba(0,0,0,0.6)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border p-6"
        style={{ borderColor: EMBER_BORDER, background: EMBER_SURFACE }}
        onClick={(e) => e.stopPropagation()}
      >
        <p
          className="text-[10px] font-mono tracking-widest uppercase mb-2"
          style={{ color: EMBER_AMBER }}
        >
          Academy created
        </p>
        <h2 className="text-xl font-bold text-white mb-1">
          {result.academy.name}
        </h2>
        <p className="text-sm mb-5" style={{ color: EMBER_TEXT_MUTED }}>
          /academies/{result.academy.slug}
        </p>

        <div
          className="rounded-xl border px-4 py-1 mb-4"
          style={{ borderColor: EMBER_BORDER, background: EMBER_BG }}
        >
          <CredentialRow label="Email" value={result.owner.email} />
          <CredentialRow label="Username" value={result.owner.username} />
          <CredentialRow label="Password" value={result.owner.temporaryPassword} />
        </div>

        <p className="text-xs mb-5" style={{ color: EMBER_TEXT_FAINT }}>
          Share these credentials with the new academy owner — this password
          is only shown once and can't be retrieved again.
        </p>

        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold text-sm border transition-colors hover:bg-white/5"
            style={{ borderColor: EMBER_BORDER, color: "#C9BDAE" }}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? "Copied" : "Copy credentials"}
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg font-semibold text-sm text-black transition-all hover:opacity-90"
            style={{ background: EMBER_GRADIENT }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
