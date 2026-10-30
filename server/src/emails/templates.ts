import { APP_URL } from "../config/appUrl.js";

// Every email the server sends, as pure functions: no sending here, so they can
// be rendered and checked on their own. Every value is escaped, since names and
// academy names come from users (the academy's from the public inquiry form).

export type Email = {
  subject: string;
  html: string;
  // The sender's display name; sendEmail defaults to "Ember".
  fromName?: string;
};

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
}

// Subjects and display names are headers: one line only.
function oneLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export function academyLoginUrl(slug: string): string {
  return `${APP_URL}/academies/${encodeURIComponent(slug)}/login`;
}

function credentialsHtml(opts: {
  heading: string;
  intro: string;
  email: string;
  password: string;
  loginUrl: string;
  loginText: string;
}): string {
  return `
        <h1>${escapeHtml(opts.heading)}</h1>
        <p>${escapeHtml(opts.intro)}</p>
        <p><strong>Email:</strong> ${escapeHtml(opts.email)}</p>
        <p><strong>Password:</strong> ${escapeHtml(opts.password)}</p>
        <p>Log in here: <a href="${escapeHtml(opts.loginUrl)}">${escapeHtml(opts.loginText)}</a></p>
      `;
}

// To a new owner when an admin accepts their inquiry. From Ember: the owner
// signed up with Ember.
export function ownerWelcomeEmail(opts: {
  username: string;
  email: string;
  temporaryPassword: string;
  academyName: string;
  academySlug: string;
}): Email {
  return {
    subject: "Your academy is accepted at Ember",
    html: credentialsHtml({
      heading: `Welcome to Ember, ${opts.username}!`,
      intro: "Your owner account has been created. Here are your login details:",
      email: opts.email,
      password: opts.temporaryPassword,
      loginUrl: academyLoginUrl(opts.academySlug),
      loginText: `Log in to ${opts.academyName}`,
    }),
  };
}

// To a new instructor, created by their academy's owner. From the academy.
export function instructorInviteEmail(opts: {
  username: string;
  email: string;
  password: string;
  academyName: string;
  academySlug: string;
}): Email {
  return {
    subject: oneLine(`You've been invited to teach on ${opts.academyName}`),
    fromName: oneLine(opts.academyName),
    html: credentialsHtml({
      heading: `Welcome to ${opts.academyName}, ${opts.username}!`,
      intro: "Your instructor account has been created. Here are your login details:",
      email: opts.email,
      password: opts.password,
      loginUrl: academyLoginUrl(opts.academySlug),
      loginText: `Log in to ${opts.academyName}`,
    }),
  };
}
