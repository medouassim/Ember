// Deliberately its own key, distinct from the academy user's "cood_token" —
// so an academy session and a platform admin session can coexist in the
// same browser without either one clobbering the other.
const PLATFORM_ADMIN_TOKEN_KEY = "ember_admin_token";

export function savePlatformAdminToken(token: string) {
  localStorage.setItem(PLATFORM_ADMIN_TOKEN_KEY, token);
}

export function getPlatformAdminToken(): string | null {
  if (typeof window === "undefined") return null; // safety for server-side
  return localStorage.getItem(PLATFORM_ADMIN_TOKEN_KEY);
}

export function removePlatformAdminToken() {
  localStorage.removeItem(PLATFORM_ADMIN_TOKEN_KEY);
}
