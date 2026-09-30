"use client";

import type { ReactNode } from "react";
import type { User } from "@/lib/auth-context";

export default function AccountInfoCard({
  user,
  footer,
}: {
  user: User;
  footer?: ReactNode;
}) {
  const rows = [
    { label: "Username", value: user.username, capitalize: false },
    { label: "Email", value: user.email, capitalize: false },
    { label: "Role", value: user.role, capitalize: true },
  ];

  return (
    <section className="rounded-3xl border border-border bg-surface/70 p-6 md:p-7">
      <p className="text-xs uppercase tracking-[0.16em] font-semibold text-text-muted mb-1">Account</p>
      <h2 className="text-lg font-bold text-white mb-5">Your details</h2>

      <dl className="divide-y divide-border">
        {rows.map(({ label, value, capitalize }) => (
          <div key={label} className="flex items-center justify-between gap-4 py-3 first:pt-0">
            <dt className="text-sm text-text-muted">{label}</dt>
            <dd className={`text-sm font-medium text-white truncate ${capitalize ? "capitalize" : ""}`}>{value}</dd>
          </div>
        ))}
      </dl>

      {footer && <div className="mt-5 border-t border-border pt-5">{footer}</div>}
    </section>
  );
}
