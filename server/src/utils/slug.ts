// Lowercase, hyphenated, alphanumeric-only slug — falls back to "academy"
// if the input has nothing slug-worthy in it (e.g. all punctuation).
export function slugify(input: string, fallback = "academy"): string {
  const slug = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);

  return slug || fallback;
}

// Appends -2, -3, ... to `base` until `exists` reports no collision.
export async function generateUniqueSlug(
  base: string,
  exists: (candidate: string) => Promise<boolean>
): Promise<string> {
  let candidate = base;
  let suffix = 2;

  while (await exists(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix++;
  }

  return candidate;
}
