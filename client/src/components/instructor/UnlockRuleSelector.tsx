"use client";

import { useId, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import api from "@/lib/api";
import { PATHS_KEY, type Path } from "@/lib/hooks/usePaths";

// How floors unlock: the % of the previous floor a student must finish.
// Lessons inside a floor are always sequential — that isn't configurable.
const RULES = [
  { value: 100, label: "Strict", hint: "Students finish every lesson on a floor before the next floor opens." },
  { value: 70, label: "Flexible", hint: "The next floor opens once 70% of the previous floor is done." },
  { value: 0, label: "Open", hint: "Every floor is open from the start." },
] as const;

export default function UnlockRuleSelector({ path }: { path: Path }) {
  const queryClient = useQueryClient();
  const name = useId();
  const [error, setError] = useState("");
  // The value being saved. Shown immediately so the radio never snaps back
  // while the request (and the async optimistic cache update) is in flight.
  const [pending, setPending] = useState<number | null>(null);
  const current = pending ?? path.unlockThreshold ?? 100;
  const isPreset = RULES.some((r) => r.value === current);

  // Optimistic: the radio moves immediately; rolled back if the save fails.
  const mutation = useMutation({
    mutationFn: async (unlockThreshold: number) => {
      const res = await api.put(`/paths/${path._id}`, { unlockThreshold });
      return res.data.data as Path;
    },
    onMutate: async (unlockThreshold) => {
      setError("");
      await queryClient.cancelQueries({ queryKey: PATHS_KEY });
      const previous = queryClient.getQueryData<Path[]>(PATHS_KEY);
      queryClient.setQueryData<Path[]>(PATHS_KEY, (list) =>
        list?.map((p) => (p._id === path._id ? { ...p, unlockThreshold } : p))
      );
      return { previous };
    },
    onError: (err, _value, context) => {
      if (context?.previous) queryClient.setQueryData(PATHS_KEY, context.previous);
      setError(
        axios.isAxiosError(err)
          ? err.response?.data?.error || err.response?.data?.message || "Couldn't save the unlock rule."
          : "Couldn't save the unlock rule."
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["progress"] });
    },
    onSettled: () => setPending(null),
  });

  return (
    <fieldset className="space-y-3">
      <legend className="sr-only">How floors unlock</legend>
      {RULES.map((rule) => {
        const id = `${name}-${rule.value}`;
        const checked = current === rule.value;
        return (
          <label
            key={rule.value}
            htmlFor={id}
            className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
              checked ? "border-primary bg-primary/10" : "border-border bg-surface hover:border-primary/40"
            }`}
          >
            <input
              id={id}
              type="radio"
              name={name}
              value={rule.value}
              checked={checked}
              disabled={mutation.isPending}
              onChange={() => {
                setPending(rule.value);
                mutation.mutate(rule.value);
              }}
              className="mt-1 accent-[var(--color-primary)]"
            />
            <span>
              <span className="block font-semibold text-text">
                {rule.label} <span className="font-normal text-text-muted">({rule.value}%)</span>
              </span>
              <span className="block text-sm text-text-muted">{rule.hint}</span>
            </span>
          </label>
        );
      })}
      {!isPreset && (
        <p className="text-sm text-text-muted">Currently set to a custom {current}%. Pick a rule above to change it.</p>
      )}
      <p className="text-sm text-text-muted">Lessons inside a floor are always completed in order.</p>
      {error && (
        <p role="alert" className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}
    </fieldset>
  );
}
