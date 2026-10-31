// Starting points for the owner's hero icons: picking a set fills the
// selection, which they then edit. Same ids and names as HERO_ICON_SETS in
// server/src/utils/landingOptions.ts.

export type HeroIconSet = { id: string; name: string; icons: readonly string[] };

export const HERO_ICON_SETS: readonly HeroIconSet[] = [
  { id: "code", name: "Code", icons: ["code", "terminal", "braces", "git-branch", "cpu", "database", "bug", "binary"] },
  { id: "science", name: "Science", icons: ["atom", "flask-conical", "microscope", "dna", "telescope", "orbit", "magnet", "sigma"] },
  { id: "languages", name: "Languages", icons: ["languages", "book-open", "message-circle", "speech", "pen", "quote", "spell-check", "graduation-cap"] },
  { id: "art-design", name: "Art & design", icons: ["palette", "brush", "pen-tool", "shapes", "camera", "aperture", "swatch-book", "sparkles"] },
  { id: "business", name: "Business", icons: ["briefcase", "chart-line", "trending-up", "coins", "handshake", "target", "lightbulb", "presentation"] },
  { id: "music", name: "Music", icons: ["music", "headphones", "guitar", "piano", "drum", "mic-vocal", "audio-waveform", "disc-3"] },
];

export function findHeroIconSet(id: string | null | undefined): HeroIconSet | undefined {
  return HERO_ICON_SETS.find((set) => set.id === id);
}
