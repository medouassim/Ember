// What an owner may store for the academy landing page's hero. The client has
// the same lists with the components attached
// (client/src/components/academy/backgrounds/registry.ts and
// client/src/components/academy/icons/iconAllowlist.ts, iconSets.ts); keep the
// ids and names here in step with those files.

// Background presets an owner can pick. Only presets marked `ready: true` in
// the client registry belong here; placeholders stay unselectable.
export const READY_BACKGROUND_PRESET_IDS = ["code"] as const;

export const HERO_BACKGROUND_KINDS = ["default", "preset", "image"] as const;

export const MAX_HERO_ICONS = 8;

// A curated list of lucide icon names (kebab-case, as lucide names them), so
// academy pages never ship the whole library.
export const HERO_ICON_NAMES = [
  // Code & tech
  "code", "code-xml", "terminal", "square-terminal", "braces", "brackets", "binary", "bug",
  "cpu", "database", "server", "git-branch", "git-merge", "laptop", "monitor", "keyboard",
  "cloud", "file-code", "wrench", "puzzle", "layers", "smartphone",
  // Science
  "atom", "flask-conical", "test-tube", "microscope", "telescope", "dna", "orbit", "magnet",
  "thermometer", "sigma", "pi", "infinity", "calculator", "ruler", "compass", "globe",
  "leaf", "sprout", "moon", "sun", "rocket", "satellite",
  // Languages & writing
  "languages", "book", "book-open", "library", "message-circle", "messages-square", "speech",
  "mic", "pen", "pencil", "notebook-pen", "scroll", "quote", "type", "whole-word",
  "spell-check", "graduation-cap",
  // Art & design
  "palette", "brush", "paintbrush", "pen-tool", "shapes", "image", "camera", "aperture",
  "frame", "crop", "scissors", "spray-can", "swatch-book", "droplet", "sparkles",
  // Business
  "briefcase", "chart-line", "chart-column", "chart-pie", "trending-up", "dollar-sign", "coins",
  "wallet", "handshake", "building-2", "landmark", "presentation", "target", "lightbulb",
  "calendar", "clipboard-list", "badge-check", "piggy-bank", "store", "banknote",
  // Music
  "music", "music-2", "music-4", "headphones", "guitar", "piano", "drum", "mic-vocal", "radio",
  "disc-3", "audio-lines", "volume-2", "audio-waveform",
  // General
  "heart", "star", "flame", "trophy", "award", "medal", "crown", "gem", "key", "lock", "shield",
  "flag", "map", "map-pin", "mountain", "tree-pine", "flower", "feather", "wand",
  "wand-sparkles", "eye", "hand-fist", "hourglass", "clock", "timer", "bell", "gift",
  "gamepad-2", "sword", "swords", "castle", "bot", "brain", "bike", "plane", "coffee", "apple",
  "smile", "users", "school", "backpack", "dumbbell", "heart-pulse", "stethoscope", "pill",
  "activity", "snowflake", "waves", "wind", "zap",
] as const;

// Starting points: picking a set fills the selection, which the owner then edits.
export const HERO_ICON_SETS: Record<string, readonly (typeof HERO_ICON_NAMES)[number][]> = {
  code: ["code", "terminal", "braces", "git-branch", "cpu", "database", "bug", "binary"],
  science: ["atom", "flask-conical", "microscope", "dna", "telescope", "orbit", "magnet", "sigma"],
  languages: ["languages", "book-open", "message-circle", "speech", "pen", "quote", "spell-check", "graduation-cap"],
  "art-design": ["palette", "brush", "pen-tool", "shapes", "camera", "aperture", "swatch-book", "sparkles"],
  business: ["briefcase", "chart-line", "trending-up", "coins", "handshake", "target", "lightbulb", "presentation"],
  music: ["music", "headphones", "guitar", "piano", "drum", "mic-vocal", "audio-waveform", "disc-3"],
};

export const HERO_ICON_SET_IDS = Object.keys(HERO_ICON_SETS);

const ICON_NAME_SET = new Set<string>(HERO_ICON_NAMES);

export function isHeroIconName(value: unknown): value is (typeof HERO_ICON_NAMES)[number] {
  return typeof value === "string" && ICON_NAME_SET.has(value);
}
