// Fixed film-grain overlay that gives Ember's flat dark background some tooth.
//
// The texture is an inlined SVG feTurbulence tile (no network request, no asset
// file). The browser rasterises the tile once and repeats it, so this costs
// nothing per frame — it's a static painted layer, and `fixed` means it never
// repaints on scroll.
//
// pointer-events-none keeps every button/link underneath clickable, and the
// element carries no class GSAP selects on, so it stays out of the animations.
const GRAIN_TILE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E";

export default function EmberGrain() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 opacity-[0.04]"
      style={{
        backgroundImage: `url("${GRAIN_TILE}")`,
        backgroundRepeat: "repeat",
      }}
    />
  );
}
