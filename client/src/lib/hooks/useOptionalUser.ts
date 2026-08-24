"use client";

import { useEffect, useState } from "react";
import { getToken } from "@/lib/auth";
import { useUser } from "@/lib/hooks/useUser";

// For public pages (landing, hero) that render outside AuthProvider.
// Token presence is only checked after mount so the first client render
// matches the server-rendered HTML (localStorage isn't available during SSR).
export function useOptionalUser() {
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    setHasToken(!!getToken());
  }, []);

  const { data: user } = useUser(hasToken);
  return { isLoggedIn: hasToken, user };
}
