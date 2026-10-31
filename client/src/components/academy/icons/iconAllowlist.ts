// The hero icon allowlist: lucide names grouped for the picker. Same names as
// server/src/utils/landingOptions.ts (HERO_ICON_NAMES), which validates what
// owners save. Plain data, so the landing page never imports the whole list
// of components; iconComponents.ts holds those.

export type HeroIconCategory = { id: string; label: string; names: readonly string[] };

export const HERO_ICON_CATEGORIES: readonly HeroIconCategory[] = [
  {
    id: "code-tech",
    label: "Code & tech",
    names: ["code", "code-xml", "terminal", "square-terminal", "braces", "brackets", "binary", "bug", "cpu", "database", "server", "git-branch", "git-merge", "laptop", "monitor", "keyboard", "cloud", "file-code", "wrench", "puzzle", "layers", "smartphone"],
  },
  {
    id: "science",
    label: "Science",
    names: ["atom", "flask-conical", "test-tube", "microscope", "telescope", "dna", "orbit", "magnet", "thermometer", "sigma", "pi", "infinity", "calculator", "ruler", "compass", "globe", "leaf", "sprout", "moon", "sun", "rocket", "satellite"],
  },
  {
    id: "languages-writing",
    label: "Languages & writing",
    names: ["languages", "book", "book-open", "library", "message-circle", "messages-square", "speech", "mic", "pen", "pencil", "notebook-pen", "scroll", "quote", "type", "whole-word", "spell-check", "graduation-cap"],
  },
  {
    id: "art-design",
    label: "Art & design",
    names: ["palette", "brush", "paintbrush", "pen-tool", "shapes", "image", "camera", "aperture", "frame", "crop", "scissors", "spray-can", "swatch-book", "droplet", "sparkles"],
  },
  {
    id: "business",
    label: "Business",
    names: ["briefcase", "chart-line", "chart-column", "chart-pie", "trending-up", "dollar-sign", "coins", "wallet", "handshake", "building-2", "landmark", "presentation", "target", "lightbulb", "calendar", "clipboard-list", "badge-check", "piggy-bank", "store", "banknote"],
  },
  {
    id: "music",
    label: "Music",
    names: ["music", "music-2", "music-4", "headphones", "guitar", "piano", "drum", "mic-vocal", "radio", "disc-3", "audio-lines", "volume-2", "audio-waveform"],
  },
  {
    id: "general",
    label: "General",
    names: ["heart", "star", "flame", "trophy", "award", "medal", "crown", "gem", "key", "lock", "shield", "flag", "map", "map-pin", "mountain", "tree-pine", "flower", "feather", "wand", "wand-sparkles", "eye", "hand-fist", "hourglass", "clock", "timer", "bell", "gift", "gamepad-2", "sword", "swords", "castle", "bot", "brain", "bike", "plane", "coffee", "apple", "smile", "users", "school", "backpack", "dumbbell", "heart-pulse", "stethoscope", "pill", "activity", "snowflake", "waves", "wind", "zap"],
  },
];

export const HERO_ICON_NAMES: readonly string[] = HERO_ICON_CATEGORIES.flatMap((c) => c.names);

const NAME_SET = new Set(HERO_ICON_NAMES);

export function isHeroIconName(value: unknown): value is string {
  return typeof value === "string" && NAME_SET.has(value);
}

/** "wand-sparkles" → "Wand sparkles"; "music-2" → "Music". */
export function heroIconLabel(name: string): string {
  const words = name.replace(/-d+$/, "").replace(/-/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export const MAX_HERO_ICONS = 8;
