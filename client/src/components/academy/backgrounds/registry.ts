import type { BackgroundPreset } from "./types";
import CodeBackground, { CodeThumbnail } from "./CodeBackground";
import PlaceholderBackground, { PlaceholderThumbnail } from "./PlaceholderBackground";

// The ten background preset slots (README.md explains how to add one). Ids are
// what academies store; a ready preset's id must also be listed in
// READY_BACKGROUND_PRESET_IDS (server/src/utils/landingOptions.ts).
const placeholder = (n: number): BackgroundPreset => ({
  id: `preset-${n}`,
  name: `Preset ${n}`,
  ready: false,
  Thumbnail: PlaceholderThumbnail,
  Background: PlaceholderBackground,
});

export const BACKGROUND_PRESETS: readonly BackgroundPreset[] = [
  { id: "code", name: "Code", ready: true, Thumbnail: CodeThumbnail, Background: CodeBackground, statsCard: "terminal" },
  placeholder(2),
  placeholder(3),
  placeholder(4),
  placeholder(5),
  placeholder(6),
  placeholder(7),
  placeholder(8),
  placeholder(9),
  placeholder(10),
];

/** A ready preset by id; undefined for unknown ids and placeholders. */
export function findReadyPreset(id: string | null | undefined): BackgroundPreset | undefined {
  return BACKGROUND_PRESETS.find((preset) => preset.ready && preset.id === id);
}
