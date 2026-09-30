"use client";

import { useState } from "react";

// Falls back to initials when no avatarUrl is set — and also when a set URL
// fails to load, since these are arbitrary user-pasted links. Tracking *which*
// url failed (rather than a boolean) means a newly-typed url is retried
// automatically, with no reset effect needed.
export default function ProfileAvatar({
  src,
  username,
  size = "md",
}: {
  src?: string;
  username: string;
  size?: "md" | "lg";
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const dims = size === "lg" ? "h-20 w-20 text-2xl" : "h-12 w-12 text-base";
  const initials = username.slice(0, 2).toUpperCase();

  if (!src || failedSrc === src) {
    return (
      <div
        className={`${dims} shrink-0 grid place-items-center rounded-2xl font-bold text-white`}
        style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}
      >
        {initials}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={username}
      onError={() => setFailedSrc(src)}
      className={`${dims} shrink-0 rounded-2xl border border-border object-cover`}
    />
  );
}
