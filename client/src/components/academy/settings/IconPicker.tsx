"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import type { AcademyHeroIcons } from "@/types/Academy";
import { HERO_ICON_COMPONENTS } from "../icons/iconComponents";
import { HERO_ICON_CATEGORIES, MAX_HERO_ICONS, heroIconLabel } from "../icons/iconAllowlist";
import { HERO_ICON_SETS, findHeroIconSet } from "../icons/iconSets";

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text";

/**
 * The hero's floating icons: start from a set (it fills the selection), then
 * add from the searchable allowlist or remove, up to eight.
 */
export default function IconPicker({
  value,
  onChange,
}: {
  value: AcademyHeroIcons;
  onChange: (next: AcademyHeroIcons) => void;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const selected = value.names;
  const full = selected.length >= MAX_HERO_ICONS;
  const currentSet = findHeroIconSet(value.setId);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HERO_ICON_CATEGORIES.map((category) => ({
      ...category,
      names: q
        ? category.names.filter(
            (name) => name.includes(q.replace(/\s+/g, "-")) || heroIconLabel(name).toLowerCase().includes(q) || category.label.toLowerCase().includes(q)
          )
        : category.names,
    })).filter((category) => category.names.length > 0);
  }, [query]);
  const matches = groups.reduce((sum, g) => sum + g.names.length, 0);

  function toggle(name: string) {
    if (selected.includes(name)) onChange({ ...value, names: selected.filter((n) => n !== name) });
    else if (!full) onChange({ ...value, names: [...selected, name] });
  }

  // Removing a chip removes its button too: keep keyboard focus nearby (the
  // next chip, else the previous one, else the search field).
  const chipButtons = useRef(new Map<string, HTMLButtonElement>());
  const searchRef = useRef<HTMLInputElement>(null);
  const focusAfterRemoval = useRef<string | null>(null);
  function removeChip(name: string) {
    const index = selected.indexOf(name);
    const rest = selected.filter((n) => n !== name);
    focusAfterRemoval.current = rest[index] ?? rest[index - 1] ?? "";
    toggle(name);
  }
  useEffect(() => {
    const target = focusAfterRemoval.current;
    if (target === null) return;
    focusAfterRemoval.current = null;
    (target ? chipButtons.current.get(target) : searchRef.current)?.focus();
  }, [selected]);

  return (
    <div className="space-y-6">
      <div>
        <p id={`${id}-sets`} className="text-sm font-medium text-text-muted mb-2">
          Start from a set
        </p>
        <div role="group" aria-labelledby={`${id}-sets`} className="flex flex-wrap gap-2">
          {HERO_ICON_SETS.map((set) => (
            <button
              key={set.id}
              type="button"
              aria-pressed={value.setId === set.id}
              onClick={() => onChange({ setId: set.id, names: [...set.icons] })}
              className={`px-3 py-1.5 rounded-full text-sm transition-colors ${FOCUS} ${
                value.setId === set.id ? "bg-primary text-white" : "bg-background text-text-muted ring-1 ring-border hover:text-white"
              }`}
            >
              {set.name}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-text-muted">Picking a set replaces your current icons. You can then add or remove any.</p>
      </div>

      <div>
        <p className="text-sm font-medium text-text-muted mb-2" id={`${id}-selection`}>
          Your icons{" "}
          <span className="text-xs">
            ({selected.length} of {MAX_HERO_ICONS}
            {currentSet ? `, from ${currentSet.name}` : ""})
          </span>
        </p>
        {selected.length === 0 ? (
          <p className="text-sm text-text-muted">No icons: the hero shows none.</p>
        ) : (
          <ul aria-labelledby={`${id}-selection`} className="flex flex-wrap gap-2">
            {selected.map((name) => {
              const Icon = HERO_ICON_COMPONENTS[name];
              if (!Icon) return null;
              return (
                <li key={name} className="flex items-center gap-2 rounded-xl bg-background ring-1 ring-border pl-3 pr-1 py-1">
                  <Icon size={18} aria-hidden="true" className="text-primary" />
                  <span className="text-sm text-white">{heroIconLabel(name)}</span>
                  <button
                    type="button"
                    ref={(el) => {
                      if (el) chipButtons.current.set(name, el);
                      else chipButtons.current.delete(name);
                    }}
                    onClick={() => removeChip(name)}
                    aria-label={`Remove ${heroIconLabel(name)}`}
                    className={`grid h-7 w-7 place-items-center rounded-lg text-text-muted hover:text-white hover:bg-surface ${FOCUS}`}
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {selected.length > 0 && (
          <button
            type="button"
            onClick={() => {
              focusAfterRemoval.current = "";
              onChange({ setId: null, names: [] });
            }}
            className={`mt-3 text-xs text-text-muted underline underline-offset-2 hover:text-white rounded ${FOCUS}`}
          >
            Clear all icons
          </button>
        )}
      </div>

      <div>
        <label htmlFor={`${id}-search`} className="text-sm font-medium text-text-muted block mb-2">
          Add icons
        </label>
        <input
          ref={searchRef}
          id={`${id}-search`}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search, e.g. book, music, rocket"
          aria-describedby={`${id}-status`}
          autoComplete="off"
          className="w-full px-4 py-3 rounded-xl bg-background border border-border text-white focus:outline-none focus:ring-2 focus:ring-primary/60 transition-shadow"
        />
        <p id={`${id}-status`} className="mt-1.5 text-xs text-text-muted" aria-live="polite">
          {full
            ? `You have ${MAX_HERO_ICONS} icons, the most the hero shows. Remove one to add another.`
            : `${matches} icon${matches === 1 ? "" : "s"}${query.trim() ? ` match "${query.trim()}"` : ""}.`}
        </p>
        <div className="mt-3 max-h-72 overflow-y-auto rounded-2xl bg-background ring-1 ring-border p-3 space-y-4">
          {groups.map((group) => (
            <div key={group.id} role="group" aria-label={group.label}>
              <p className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-2" aria-hidden="true">
                {group.label}
              </p>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1.5">
                {group.names.map((name) => {
                  const Icon = HERO_ICON_COMPONENTS[name];
                  const on = selected.includes(name);
                  const label = heroIconLabel(name);
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => toggle(name)}
                      aria-pressed={on}
                      disabled={!on && full}
                      aria-label={label}
                      title={label}
                      className={`grid h-11 place-items-center rounded-lg transition-colors disabled:opacity-35 disabled:cursor-not-allowed ${FOCUS} ${
                        on ? "bg-primary text-white" : "text-text-muted hover:bg-surface hover:text-white"
                      }`}
                    >
                      <Icon size={20} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {groups.length === 0 && <p className="text-sm text-text-muted">No icon matches. Try another word.</p>}
        </div>
      </div>
    </div>
  );
}
