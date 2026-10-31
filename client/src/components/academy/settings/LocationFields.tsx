"use client";

import { useId } from "react";
import { formatLocation } from "@/lib/academyLanding";
import { MAX_PLACE_LENGTH, previewLocation, type LocationDraft, type LocationErrors } from "./landingForm";

const INPUT =
  "w-full px-4 py-3 rounded-xl bg-background border border-border text-white focus:outline-none focus:ring-2 focus:ring-primary/60 transition-shadow aria-invalid:ring-2 aria-invalid:ring-red-400/70";

/** Place, latitude and longitude for the hero's location line, all optional. */
export default function LocationFields({
  value,
  errors,
  onChange,
}: {
  value: LocationDraft;
  errors: LocationErrors;
  onChange: (next: LocationDraft) => void;
}) {
  const id = useId();
  const line = formatLocation(previewLocation(value));

  const field = (key: keyof LocationDraft, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={`${id}-${key}`} className="text-sm font-medium text-text-muted block mb-2">
        {label}
      </label>
      <input
        id={`${id}-${key}`}
        type="text"
        value={value[key]}
        onChange={(e) => onChange({ ...value, [key]: e.target.value })}
        aria-invalid={errors[key] ? true : undefined}
        aria-describedby={errors[key] ? `${id}-${key}-error` : undefined}
        className={INPUT}
        {...props}
      />
      {errors[key] && (
        <p id={`${id}-${key}-error`} className="mt-1.5 text-xs text-red-400">
          {errors[key]}
        </p>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      {field("place", "Place", { maxLength: MAX_PLACE_LENGTH, placeholder: "City, country", autoComplete: "off" })}
      <div className="grid sm:grid-cols-2 gap-4">
        {field("latitude", "Latitude", { inputMode: "decimal", placeholder: "-90 to 90", autoComplete: "off" })}
        {field("longitude", "Longitude", { inputMode: "decimal", placeholder: "-180 to 180", autoComplete: "off" })}
      </div>
      <p className="text-xs text-text-muted" aria-live="polite">
        {line ? (
          <>
            Shown under your title: <span className="font-mono text-text">{line}</span>
          </>
        ) : (
          "Leave everything empty to hide the line. Coordinates are optional; with them, the line also shows N/S and E/W."
        )}
      </p>
    </div>
  );
}
