import { logger } from "./logger.js";

// The public URL of the web app (no trailing slash), used to build links in
// emails. Evaluated once at import, which index.ts does first: unless NODE_ENV
// is explicitly "development", a missing or invalid APP_URL stops the server
// at startup instead of mailing broken links. In development it falls back to
// the local client.
const DEV_FALLBACK = "http://localhost:3000";

function resolveAppUrl(): string {
  const raw = process.env.APP_URL?.trim();
  const isDevelopment = process.env.NODE_ENV === "development";

  let problem: string;
  if (!raw) {
    problem = "APP_URL is not set";
  } else {
    try {
      const url = new URL(raw);
      if (url.protocol === "http:" || url.protocol === "https:") return raw.replace(/\/+$/, "");
      problem = `APP_URL must be an http(s) URL, got "${raw}"`;
    } catch {
      problem = `APP_URL is not a valid URL: "${raw}"`;
    }
  }

  if (!isDevelopment) {
    throw new Error(`${problem}. Set it to the web app's public URL, e.g. https://app.example.com (see .env.example).`);
  }
  logger.warn(`${problem}; using ${DEV_FALLBACK} because NODE_ENV is "development".`);
  return DEV_FALLBACK;
}

export const APP_URL = resolveAppUrl();
