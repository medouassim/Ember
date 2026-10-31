import type { AcademyLocation } from "@/types/Academy";

// The location fields as typed (strings), and their conversion to what the
// server accepts. Same limits as server/src/validation/academies.ts.

export type LocationDraft = { place: string; latitude: string; longitude: string };

export const MAX_PLACE_LENGTH = 60;

export function toLocationDraft(location: Partial<AcademyLocation> | undefined): LocationDraft {
  const num = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? String(value) : "");
  return {
    place: typeof location?.place === "string" ? location.place : "",
    latitude: num(location?.latitude),
    longitude: num(location?.longitude),
  };
}

function parseCoordinate(raw: string, limit: number): number | null | "invalid" {
  const text = raw.trim().replace(",", ".");
  if (!text) return null;
  if (!/^[-+]?\d+(\.\d+)?$/.test(text)) return "invalid";
  const value = Number(text);
  return Math.abs(value) <= limit ? value : "invalid";
}

export type LocationErrors = { place?: string; latitude?: string; longitude?: string };

/** The location to save, or the field errors that stop it. */
export function parseLocationDraft(draft: LocationDraft):
  | { ok: true; location: AcademyLocation }
  | { ok: false; errors: LocationErrors } {
  const errors: LocationErrors = {};
  const place = draft.place.trim();
  if (place.length > MAX_PLACE_LENGTH) errors.place = `${MAX_PLACE_LENGTH} characters at most.`;

  const latitude = parseCoordinate(draft.latitude, 90);
  const longitude = parseCoordinate(draft.longitude, 180);
  if (latitude === "invalid") errors.latitude = "A number from -90 to 90.";
  if (longitude === "invalid") errors.longitude = "A number from -180 to 180.";
  if (latitude === null && typeof longitude === "number") errors.latitude = "Add the latitude too, or clear the longitude.";
  if (longitude === null && typeof latitude === "number") errors.longitude = "Add the longitude too, or clear the latitude.";

  if (Object.keys(errors).length || latitude === "invalid" || longitude === "invalid") return { ok: false, errors };
  return { ok: true, location: { place, latitude, longitude } };
}

/** The draft as it would display now (invalid coordinates are left out). */
export function previewLocation(draft: LocationDraft): Partial<AcademyLocation> {
  const latitude = parseCoordinate(draft.latitude, 90);
  const longitude = parseCoordinate(draft.longitude, 180);
  return {
    place: draft.place,
    latitude: typeof latitude === "number" ? latitude : null,
    longitude: typeof longitude === "number" ? longitude : null,
  };
}
