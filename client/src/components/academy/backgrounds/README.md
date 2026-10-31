# Academy hero backgrounds

An academy's landing hero shows one of three things (`Academy.heroBackground.kind`):

- `default`: `NeutralBackground`, a soft glow of the academy's primary colour on its background colour.
- `preset`: a ready preset from `registry.ts`, by id.
- `image`: the owner's upload (`ImageBackground`), always under the scrim from `heroScrim()`.

`HeroBackground.tsx` picks one. Anything unknown, unready or malformed falls back to the default.

## The ten slots

`registry.ts` lists ten presets. Only `code` is ready. `preset-2` … `preset-10` are placeholders (`ready: false`): the owner's picker shows them as disabled "Coming soon", the server refuses them, and if one were ever stored it would draw the default.

## Adding a preset

1. Write the component, e.g. `WavesBackground.tsx`, exporting the background as the default export and a `…Thumbnail` next to it.
2. In `registry.ts`, replace a placeholder slot: give it its id, name, `Thumbnail`, `Background`, `ready: true`, and `statsCard: "terminal"` only if the hero's progress card should look like a terminal window.
3. Add the id to `READY_BACKGROUND_PRESET_IDS` in `server/src/utils/landingOptions.ts`, or owners can't save it.
4. Check it in the owner's settings preview and on a landing page, with reduced motion on and off.

Ids are stored in the database: never rename or reuse a ready preset's id.

## The component contract

```ts
type BackgroundProps = {
  theme: AcademyTheme;                       // the academy's colours, already plain hex (safeTheme)
  academy: { name: string; slug: string };
};
type BackgroundThumbnailProps = { theme: AcademyTheme };
```

- Fill the parent: the root is `absolute inset-0 pointer-events-none overflow-hidden` with `aria-hidden="true"`. The hero has already painted the academy's background colour underneath.
- Take every colour from `theme` (or `color-mix()` of theme colours, like `dimColor()`), never a literal brand colour, so the preset suits every academy. The same values are also on the page as `--color-*` variables.
- No layout impact: nothing in normal flow, no fixed sizes that could widen the page.
- Keep the centre (roughly the middle 40%) quiet: the headline sits there.
- Thumbnails are small static drawings (the picker shows them at about 160 × 100). No images, no motion.

## Reduced motion

Under `prefers-reduced-motion: reduce` nothing moves. Use the shared `drift` class from `../drift.module.css` (it stops itself), or put any other animation behind a `@media (prefers-reduced-motion: no-preference)` rule in a CSS module.

## Performance

- Server components only: no `"use client"`, no hooks, no GSAP, no event listeners. The landing page renders the background on the server, so a preset costs its HTML and CSS, not JavaScript.
- CSS animation of `transform` and `opacity` only. No animated `filter`, `box-shadow`, `background-position` or layout properties, and no `backdrop-filter`.
- No images or fonts of its own; at most about 30 animated elements.
- Large blurred glows: use `radial-gradient` rather than `filter: blur()`.
