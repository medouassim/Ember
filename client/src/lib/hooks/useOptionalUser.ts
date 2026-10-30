"use client";

import { useSyncExternalStore } from "react";
import { getToken } from "@/lib/auth";
import { useUser } from "@/lib/hooks/useUser";

// No subscription: nothing signals a login or logout here, as before.
const subscribe = () => () => {};

// For public pages (landing, hero) that render outside AuthProvider.
// The server snapshot is false, so hydration matches the server-rendered HTML
// (localStorage isn't available during SSR); the client then reads the token.
export function useOptionalUser() {
  const hasToken = useSyncExternalStore(subscribe, () => !!getToken(), () => false);

  const { data: user } = useUser(hasToken);
  return { isLoggedIn: hasToken, user };
}
