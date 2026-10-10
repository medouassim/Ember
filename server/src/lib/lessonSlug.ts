// Pure helpers for a lesson's internal unique key (Lesson.mdxSlug). No DB
// access — uniqueness is enforced by the { academyId, mdxSlug } index and the
// retry in createLesson.

const TITLE_SLUG_MAX = 50;
const FALLBACK = "lesson";

/**
 * Unicode-aware slug: "Éléments HTML" → "elements-html", "مقدمة في HTML" →
 * "مقدمة-في-html". Accents are stripped (NFKD + combining marks removed);
 * letters and numbers from any script are kept, everything else collapses
 * to a single hyphen. Falls back to "lesson" when nothing slug-worthy is left.
 */
export function slugifyTitle(title: string): string {
  const slug = title
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");

  // Slice by code point so a cut never splits a surrogate pair, then re-trim
  // in case the cut landed right after a hyphen.
  const capped = Array.from(slug).slice(0, TITLE_SLUG_MAX).join("").replace(/-+$/g, "");

  return capped || FALLBACK;
}

// e.g. "frontend/what-is-html". Floor and order are deliberately not part of
// it: both can change (moves, reorders) and the slug never does.
export function buildLessonSlug(params: { pathSlug: string; title: string }): string {
  const { pathSlug, title } = params;
  return `${pathSlug}/${slugifyTitle(title)}`;
}
