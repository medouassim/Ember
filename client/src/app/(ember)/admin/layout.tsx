import type { Metadata } from "next";

// Covers /admin and /admin/login; the flame icon comes from the (ember) layout.
export const metadata: Metadata = { title: "Admin" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
