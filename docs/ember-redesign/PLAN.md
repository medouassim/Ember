# Ember forge redesign: plan and decisions

Session A (done on branch `redesign/forge`): logo, favicon, navbar, hero layout with a static anvil, clean-up.
Session A.2 (done, superseded by A.3): the academies stood on the anvil in a compact hero.
Session A.3 (done): hybrid hero (the old hero's two-column layout, warmth and message, with the COOD card and no anvil) and a forge "How it works" section that holds the anvil.
Session A.4 (done): "How it works" became a pinned, scroll-driven forging scene with one shared heat value; the hero label became a signature line; one container and one heading style across the landing.
Session A.5 (done): the pinned scene scales to fit (zoom, down to 0.8) instead of falling back; below that, a static sketch; quiet stage and temperature labels.
Session B (done): the React Three Fiber anvil inside `ForgeStage`, driven by the shared heat, in the pinned version only.
Session B.2 (done): drag to turn the anvil, fixed connector ends, the forged card raised above the anvil with a cooling edge and a flame hallmark.

HANDOFF.md stays the source of truth for visuals and copy, except where a decision below overrides it. This file records how it was wired into the repo and what was decided.

## Routes and file layout

Ember-side pages live in the `(ember)` route group. URLs did not change.

```
client/src/app/
  (ember)/layout.tsx          server: next/font (3 families), forge.css, Ember metadata + icons, .ember-forge wrapper
  (ember)/forge.css           forge tokens, the border-colour fix, keyframes, the scene layouts, the pre-paint guard, reduced-motion rules
  (ember)/page.tsx            /  : EmberNav → ForgeHero → ForgeSection → TempLanding → EmberFooter
  (ember)/pricing/page.tsx    /pricing
  (ember)/academies/page.tsx  /academies (directory only)
  (ember)/admin/layout.tsx    title "Admin" for /admin and /admin/login
  (ember)/admin/page.tsx, (ember)/admin/login/page.tsx
  academies/[academySlug]/**  academy surface, OUTSIDE the group (only layout.tsx touched: generateMetadata)
  globals.css                 unchanged except one additive @theme inline block

client/src/components/ember/
  EmberLogo.tsx         flame mark, variant "heat" | "mono", per-instance gradient id (useId)
  ForgeButton.tsx       chamfered primary (old orange gradient + glow) / bordered secondary, focus ring survives the clip
  EmberNav.tsx          server, no props
  EmberNavMenu.tsx      client disclosure below xl
  EmberFooter.tsx       shared by /, /pricing, /academies
  emberTheme.ts         legacy TS colour constants + NAV_LINKS, EARLY_ACCESS_*, EMBER_CONTAINER, FORGE_FOCUS
  SectionHeading.tsx    centred display h2 + subline, shared by every landing section (no hooks: server or client)
  gsapClient.ts         client: registers ScrollTrigger, DrawSVGPlugin and useGSAP once; import GSAP from here
  TempLanding.tsx       client: features, COOD strip, form (GSAP ScrollTrigger reveals)
  InquiryForm.tsx, EmberGrain.tsx, EmberSparks.tsx
  hero/ForgeHero.tsx    server: the old hero's warm glow, h1, copy, CTAs, signature line (left), COOD card (right)
  hero/AcademyShowcase.tsx  server: the COOD card; also exports LockIcon
  forge/ForgeSection.tsx    server: "How it works", id="how": heading, the four steps, connector SVG, anvil + forged card
  forge/ForgeStory.tsx      client: picks the version, scales the corners to fit, plays the pin, owns the shared heat
  forge/forgeHeat.tsx       client: the heat store type, its context, useForgeHeat()
  forge/ForgedAcademyCard.tsx  server: the generic "Your academy" card that rises onto the anvil
  forge/forgeGeometry.ts    plain module: stage size, anvil and card placement, connector ends, scale-to-fit constants
  forge/ForgeStage.tsx      client: the anvil slot and the 3D loader (see "ForgeStage and the 3D anvil")
  forge/AnvilStatic.tsx     server: flat SVG anvil whose bar, glow and sparks follow --forge-heat
  forge/ForgeSceneBoundary.tsx  client: error boundary around the 3D scene
  forge/forgeCapability.ts  plain module: save-data, reduced data or motion, hardware WebGL
  forge/ForgeScene.tsx      client, three.js: the R3F canvas (lazy chunk, pinned version only)
  forge/scene/*             client, three.js: world, anvil, hot bar, sparks, lighting, bloom, colours

client/public/ember/icon.svg, apple-icon.png
```

## Tokens

Values live only under `.ember-forge` (set by the `(ember)` layout) in `app/(ember)/forge.css`. `globals.css` maps them to Tailwind utilities with `@theme inline`, so the utilities resolve to nothing outside Ember pages and no forge value is written to `:root`. The `forge-` prefix does not collide with the academy variables (`--color-primary`, `--color-secondary`, `--color-background`, `--color-surface`, `--color-text`, `--color-text-muted`, `--color-border`) or with `--font-sans` / `--font-mono`.

| Raw variable | Utility colour | Value |
|---|---|---|
| `--forge-bg` | `forge-bg` | `#0B0806` |
| `--forge-surface` | `forge-surface` | `#16110E` |
| `--forge-panel` | `forge-panel` | `#17110D` |
| `--forge-line` / `-2` / `-3` | `forge-line`, `forge-line-2`, `forge-line-3` | `#2A221C`, `#2E241D`, `#3A2E25` |
| `--forge-text` | `forge-text` | `#EDE6DD` |
| `--forge-muted` | `forge-muted` | `#B8AEA3` |
| `--forge-quiet` | `forge-quiet` | `#9C9086` |
| `--forge-ink` | `forge-ink` | `#1A0E05` (text on the primary CTA) |
| `--forge-heat-0` … `-4` | `forge-heat-0` … `forge-heat-4` | `#4A3A2E`, `#8E2A12`, `#E8641E`, `#FF8A3D`, `#FFD08A` |

`--forge-heat-0` was removed in A.3 (its only user had gone) and restored in A.4 as the cold end of the scene's heat: the cold bar, step 1's dot, border and connector.

Rule (A.3, replaces HANDOFF's "hottest colour only on the main CTA"): the primary CTA (`ForgeButton variant="primary"`) is filled with the old landing's orange gradient, `EMBER_GRADIENT` = `linear-gradient(135deg, #FF5E1A, #FFC145)`, with a warm `drop-shadow` glow. Use it once per view.

One-off mockup colours (card browns, the locked floors' border and text) stay as literal values in the component that uses them, as in hero-reference.html. A.4 added no new hex values: the scene uses the tokens, the approved `#D9654A` and `#8A7F74`, and the literals AnvilStatic already had.

**Border colours:** `globals.css` has `* { border-color: var(--color-border) }` outside any cascade layer. Unlayered rules beat every Tailwind utility, so `border-forge-*` and `border-[#…]` classes never applied. forge.css fixes this on Ember pages only: `.ember-forge [class*="border-forge-"] { border-color: revert-layer }`, so any element with a `border-forge-*` class gets its utility colour back. The scene's step borders are plain CSS (`border-top: 3px solid var(--forge-step-heat)`), which outranks the global rule. Other `border-*` colour classes on Ember pages are untouched and still render `#2E2E2E`; see open items.

**Scene variables** (written by ForgeStory on `.forge-scene`, read by CSS):
- `--forge-heat`: the bar's heat, 0 (heat-0) to 4 (heat-4). Unset, AnvilStatic shows the final state, `FORGE_FINAL_HEAT` = 1.
- `--forge-progress`: 0–1 through the story.
- `--forge-step-heat`: set inline per step to its heat token; colours the step's top border. Its dot and connector take the same token.
- `data-layout` (`corners` | `sketch`) and `data-mode` (`pinned` | `static`) on `.forge-scene`, set by ForgeStory; the scene's layout variables (`--forge-cols`, `--forge-step-1…4`, `--forge-anvil-area`, `--forge-title-size`, …) follow them.

Keyframes and classes in forge.css:
- `forge-spark`, drifting by `--forge-spark-dx` and rising `--forge-spark-rise` (AnvilStatic sets `-25cqw`, a quarter of the anvil box's width)
- `forge-intro` (opacity + rise, delay via `--forge-intro-delay`)
- `forge-intro-move` (rise only, used on the h1)
- `forge-ignite`, a `drop-shadow` flare on the gradient half of the h1. It is a filter because a `text-shadow` would paint over text whose fill is a clipped background. At rest it is `drop-shadow(0 0 8px rgba(255,138,61,.45))`, the old hero's resting glow.
- `forge-guard-release` and `forge-guard-heat`, the 4s fail-safe of the scene's pre-paint guard (see "How it works")

Under `prefers-reduced-motion: reduce` all animations stop and every spark is hidden (measured: 0 running animations).

## Fonts

Loaded with `next/font/google` in `app/(ember)/layout.tsx` only, so academy pages never request them (verified in A.3 on a fresh load: 0 font files and 0 forge rules on `/academies/cood`).

| Role | Family | Variable | Utility |
|---|---|---|---|
| Display / wordmark / h1 / h2 | Big Shoulders (variable, `opsz` axis) | `--forge-font-display` | `font-forge-display` |
| Body / UI | IBM Plex Sans 400/500/600 | `--forge-font-body` | `font-forge-body` |
| Technical labels | IBM Plex Mono 400/500 | `--forge-font-mono` | `font-forge-mono` |

"Big Shoulders Display" no longer exists on Google Fonts; it was merged into "Big Shoulders" with an optical-size axis. forge.css pins `font-variation-settings: "opsz" 72` on `.font-forge-display` to get the Display cut. next/font has no metrics for this family, so it cannot size-match a fallback. The layout declares the reference's condensed fallback (`Arial Narrow`, then `sans-serif-condensed`, then `sans-serif`) with `adjustFontFallback: false`, so the h1 keeps its line breaks before the font swaps in.

The layout wrapper only sets the variables. Pages opt in with `font-forge-body` (the landing does; pricing, directory and admin keep their previous fonts, apart from the shared nav, which sets `font-forge-body` itself, and the footer wordmark).

## Favicon and metadata

- `(ember)/layout.tsx`: title template `%s · Ember`, default "Ember: the forge for learning academies", description, `icon: /ember/icon.svg` (gradient mark, square viewBox), `apple: /ember/apple-icon.png` (180px, opaque `#0B0806`).
- `(ember)/admin/layout.tsx`: title "Admin" → "Admin · Ember" on /admin and /admin/login.
- Root `app/favicon.ico` (stock Next icon) deleted, so nothing global leaks into academy pages.
- `academies/[academySlug]/layout.tsx`: `generateMetadata` returns `{ title: academy.name }`, no icon. `getAcademy` is wrapped in React `cache()`, so the layout and `generateMetadata` share one fetch per request.

## Layout: one container and one heading style (A.4)

- **`EMBER_CONTAINER`** (`mx-auto w-full max-w-[1280px] px-6 md:px-12`, in emberTheme.ts) is used by the nav, the hero, "How it works", the features, the COOD strip, the form section and the footer. Measured content left edge: x 128 for all of them at 1440, and x 83 at 1350. On /pricing and /academies the footer now lines up with the nav (x 128 at 1440); their centred content is unchanged.
- The lower sections keep their divider line on an inner `border-t border-forge-line` div, as "How it works" does, so the lines span the content width.
- **`SectionHeading`**: centred h2 in Big Shoulders black, uppercase, `clamp(40px, 5vw, 60px)`, with a centred 17px `forge-muted` subline (max 560px). Used by "How it works", "Built for real academies" and "Ready to build your academy?".
- **Em dashes** in the landing copy became colons and commas (decision 19). The footer and the form had none.

## The hero

- **Layout (A.3):** the old hero's (main @ `21114a4`). From 1024px it is a grid `minmax(0,1fr) 340px` with a 64px gap, `items-center`, so the card is centred against the text column. Below 1024px it stacks: the text, then the card centred below it.
- **Text column:**
  - h1 "We help you build your own learning platform." in Big Shoulders black, uppercase, `clamp(44px, 5.6vw, 76px)`; "your own learning platform." in `EMBER_GRADIENT`
  - paragraph 17px, 19px from 768px; XP, AI tutor and leaderboard in `#FFC145` (the old `EMBER_AMBER`)
  - CTAs: primary "Request early access", secondary "See COOD, forged on Ember →" (`/academies/cood`)
  - **signature line (A.4)**, 24px under the CTAs: the heat flame at 12×18 and "The forge for learning academies" in IBM Plex Sans 15px, sentence case, normal letter spacing, `forge-quiet` (6.11:1 on the glow). It replaces the mono label that sat above the h1.
- **Measured (A.4):** whole hero, nav to the lower of the card and the signature line: bottom at 494 of 900 at 1440 × 900, and 493 of 754 at 1350 × 754. The CTA row's bottom is at 448, 447, 440, 496, 389 and 549 at 1440 × 900, 1350 × 754, 1280 × 720, 1024 × 768, 768 × 1024 and 390 × 844.
- **Warmth:** the old glow, unchanged: a 700px circle, `radial-gradient(circle, #FF5E1A, transparent 70%)`, `opacity .25`, `blur(140px)`, centred at 1/3 of the hero's height, in an `overflow-x: clip` wrapper. The card has the old preview card's warm bloom.
- **The COOD card** is a `<figure>` with an sr-only caption and its mock numbers `aria-hidden`, 340px wide, with the "Forged on Ember" stamp above its top-left.

## How it works: the forging scene (A.4, A.5)

ForgeSection renders the scene in its **final state** (all four steps, the card, heat 1). ForgeStory then lays it out and plays it. Screen readers get all four steps in every version: the animation changes only opacity, transforms, SVG stroke drawing and the heat variables, never `visibility`, `display` or layout. Nothing in the scene is focusable (measured: 0), so Tab goes from the hero's CTAs straight to the COOD strip's link and can't get stuck in the pin.

**Steps** (an `<ol>`; DOM order = reading order 1, 2, 3, 4 in both layouts):

| Step | Label (A.5) | Heat token on dot, border, connector | Title |
|---|---|---|---|
| 1 | Raw · 20°C | heat-0 | Bring your knowledge |
| 2 | Heat · 1,200°C | heat-4 | We open your academy on Ember |
| 3 | Shape · 900°C | heat-2 | Add instructors and learning paths |
| 4 | Temper · 250°C | heat-1 | Students learn and come back |

- **Label:** a small dot (8px) in the step's heat colour, then the stage and temperature in IBM Plex Sans 13px, sentence case, normal letter spacing, in `forge-muted` (9.15:1 measured). The heat colour is never on the text.
- **Title:** the most prominent text in the step: 18px semibold in the corners, 15px on phones (16px from 640px) in the sketch.
- **Description:** the A.3 copy, 15px in the corners and 13px on phones (14px from 640px) in the sketch.
- **Border:** each step has a 3px top border in its heat token, in both layouts.

**The forged card** (`ForgedAcademyCard`) reads "Your academy" and "Your first path", with "Floor 1" open and "Floor 2" and "Floor 3" locked. It has no numbers, is not COOD, and is `aria-hidden`.
- **Position (B.2):** it ends its rise above the anvil, not on the face. Its bottom sits at half the stage's height (stage y 200), so the hot bar, its glow, strikes and the lower sparks stay visible beneath it, 47px of them at 1440 × 900. This is the same in every version.
  - The position is in container units of the anvil block (`FORGE_CARD_BOTTOM = 31.25cqw`, half of the stage's 0.625 aspect).
  - The block reserves room above the stage for the card, using the `--forge-card-room` variable: 56px in the sketch, where the card overhangs the smaller stage, and 0 in the corners, where it fits. In the sketch the card stays 36px clear of steps 1–2.
  - The corners' full-size height is unchanged at 497px, so the pin thresholds are unchanged, and 1358 × 602 pins at scale 1.
- **Underside:** a warm CSS glow below it, heat-3 into heat-2, lit from the bar, plus a faint heat-3 wash on its bottom edge, below the text.
- **Cooling edge (B.2):** when the pin crosses the landing point (80% of the pin, where the rise ends) going forward, ForgeStory adds `.forge-card-cooling` to `[data-forge-card]`.
  - The panel's border animates heat-3 → heat-2 → heat-1 → `forge-line-3` over 1.5s, by time, not by scroll.
  - A `drop-shadow` glow on the unclipped wrapper fades with it, so it follows the chamfer.
  - Scrolling back above the landing point removes the class; landing again replays it.
  - Measured: hot orange at landing, heat-1 red at 0.75s, the normal border at 1.5s, reset and replayed.
  - The static versions never get the class, so they show the cooled border.
- **Hallmark (B.2):** the mono `EmberLogo` flame, 7 × 11px, in the card's square bottom-right corner, `forge-quiet` at 40% opacity, not animated, inside the `aria-hidden` card.
- **Pointer events:** `pointer-events: none`, so presses that start on it reach the 3D canvas behind.

### Versions (A.5)

| Version | Who gets it | What it shows |
|---|---|---|
| **Pinned** | fits at scale ≥ 0.8, `(pointer: fine)`, no reduced motion | the four-corner composition, scaled to fit, pinned and scrubbed |
| **Static four-corner** | fits at ≥ 0.8, fine pointer, reduced motion | the same composition, scaled, in its final state |
| **Static sketch** | doesn't fit at 0.8, every touch screen (not `pointer: fine`), and reduced motion when it doesn't fit | steps 1–2 side by side above a smaller anvil with its card, 3–4 below, all connectors drawn, steady heat-1 glow, no animation |

A.5 removed the "plays once" versions (touch four-corner and stacked), the stacked layout and its heat line, and their CSS and code.

### Scale to fit (A.5)

- **The four-corner composition is a fixed design:**
  - 1184px wide, the container's full content width
  - the anvil stage at 520px
  - the step columns at 284px
  - the heading pinned at its 60px full size (its `5vw` clamp is overridden inside the corners)

  **Measured full-size height: 497px** (heading, subline and the two step rows), the same at every viewport.
- **The scale** is the largest that fits both ways, `min(1, available width / 1184, (viewport height − 48) / 497)`, and never goes above 1. ForgeStory applies it as `zoom` on `[data-forge-fit]` (the wrapper around the heading and the scene body), with the wrapper's width set to 1184px. The pinned root fills the viewport (`min-height: 100vh`, 24px padding) and centres it.
- **Pin thresholds, derived from the measurement:**
  - width ≥ 1184 × 0.8 + 96 (the section's side padding) + 16 (room for a classic scrollbar) = **1060px**
  - height ≥ 497 × 0.8 + 48 = **446px**

  ForgeStory measures the full-size height on mount (temporarily in the corners layout at zoom 1, synchronously) and builds the `gsap.matchMedia` query from it. After `document.fonts.ready` it measures again and rebuilds the query if the height changed. On every ScrollTrigger `refreshInit` (any resize) it recomputes the scale before the triggers are measured.
- **The available width** is the section's content box. It can't be the root's: when `refreshInit` fires, ScrollTrigger still holds the pinned root at its old width. Measuring the root left a live resize from 1440 to 1100 unscaled, with 132px of horizontal overflow; measuring the section fixed it.
- **Why `zoom`, not `transform: scale()`:** `zoom` shrinks the layout box too, so the pinned root stays exactly one viewport tall and nothing overflows. It also lays the text out again at the smaller size, so text stays sharp at 0.8 (checked in a screenshot at 1300 × 446). A transform keeps the full-size layout box, which would overflow the viewport and push the pin out of shape. Its text is also a resampled raster while GSAP animates the layer. `zoom` is in every evergreen browser (Firefox since 126).
- **Before ForgeStory runs, and without JS**, forge.css picks the layout from the same thresholds as a media query, `(min-width: 1060px) and (min-height: 446px) and (pointer: fine)` (`FORGE_CORNERS_FALLBACK_QUERY`). Its default is the default-font measurement; ForgeStory's `data-layout` and `data-mode` attributes override it. Before JS the composition is fluid rather than zoomed, so it never overflows.

**Measured** (headless Chrome, scale 1 device pixels, scrollbars hidden; "connector miss" is the largest distance between a connector's drawn ends and its step and anvil points, in screen pixels, at the end of the pin):

| Viewport | Version | Scale | Connector miss | Horizontal overflow |
|---|---|---|---|---|
| 1920 × 1080 | pinned | 1 | 0.50 | 0 |
| 1440 × 900 | pinned | 1 | 0.50 | 0 |
| 1366 × 650 | pinned | 1 | 0.50 | 0 |
| 1358 × 602 (your laptop at 100%) | pinned | 1 | 0.50 | 0 |
| 1280 × 600 | pinned | 1 | 0.50 | 0 |
| 1100 × 620 | pinned | 0.848 | 0.15 | 0 |
| 1060 × 480 | pinned | 0.814 | 0.11 | 0 |
| 1300 × 446 | pinned | 0.801 | 0.10 | 0 |
| 1300 × 445 | sketch | none | 0.64 | 0 |
| 1059 × 480 | sketch | none | 0.81 | 0 |
| 1024 × 600, 960 × 560, 900 × 700 | sketch | none | 0.64 | 0 |
| 768 × 1024 | sketch | none | 0.83 | 0 |
| 390 × 844 | sketch | none | 0.35 | 0 |
| 360 × 740 | sketch | none | 0.66 | 0 |
| 1440 × 900 and 1358 × 602, reduced motion | static four-corner | 1 | 0.50 | 0 |
| 390 × 844, reduced motion | static sketch | none | 0.35 | 0 |

Live resizes switch versions with no stale triggers. Going 1440 × 900 → 1100 × 620 → 1024 × 700 → 1440 × 900 gives pinned at 0.848, then sketch, then pinned at 1, with no overflow, and the lower triggers start exactly where expected each time.

### Storyboard (pinned, unchanged from A.4)

Before the pin, a scrubbed trigger (section top from 85% to 25% of the viewport) fades step 1 in and draws its connector, so the section never arrives empty. The pin starts when the section's top reaches the viewport's top and lasts `+=150%` of the viewport height, with `scrub: 0.6`. Scrolling back plays it in reverse.

| Pin progress | Bar heat | Step | Connector | Card |
|---|---|---|---|---|
| before the pin | 0 (cold) | 1 fades in | 1 draws | hidden |
| 0–30% | 0 → 4, sparks above heat 3 | 2 appears (18–30%) | 2 draws (18–30%) | hidden |
| 30–38% | 4 (hold) | none | none | hidden |
| 38–55% | 4 → 2 | 3 appears (42–54%) | 3 draws (42–54%) | hidden |
| 55–80% | 2 → 1 | 4 appears (58–70%) | 4 draws (60–72%) | rises 66–80%, glow 68–82% |
| 80–100% | 1 (hold) | all four | all drawn | standing on the face; unpins at 100% |

### Connectors

One SVG over the scene body, whose `viewBox` is the body's size. Each path is laid out from `offsetLeft/Top/Width/Height` inside the composition. Those offsets ignore transforms, so the paths hold mid-animation. They are also all in the zoomed composition's own coordinates, like the SVG's user space, so the lines meet their ends at any scale. `getBoundingClientRect` would return scaled values, so it isn't used.
- **Corners:** from the inner end of the step's top border, as a horizontal S-curve to `FORGE_CONNECTOR_ENDS`.
- **Sketch:** from 8px under steps 1–2, and from the middle of steps 3–4's top border, as vertical S-curves to the same ends.
- **Ends (B.2):** each line ends on a small dot (r 3, in the step's heat colour) at a fixed point just outside the anvil's silhouette at rest: beyond the face's two ends, the horn tip and the heel. Turning the 3D anvil never leaves a line hanging; the live tails from Session B are gone. In the pinned scene each dot fades in as its line finishes drawing. The ends are measured from the stage element, not the anvil block, which may have room above the stage for the card.

They are re-laid on every ScrollTrigger `refreshInit` when pinned, so DrawSVGPlugin re-measures them (`invalidateOnRefresh`). In the static versions a ResizeObserver re-lays them. Without JS they aren't drawn; the steps and the card still show.

### Shared heat

- **The store:** `ForgeHeat = { progress: number; heat: number }` in `forge/forgeHeat.tsx`. ForgeStory creates one per section (`useState(createForgeHeat)`, starting at the final state) and provides it through `ForgeHeatContext`. `useForgeHeat()` returns it.
- **One writer:** the pinned timeline tweens `heat.heat` directly and sets `heat.progress` to its own progress in `onUpdate`. Each update mirrors both to `--forge-heat` / `--forge-progress` on `.forge-scene`. The static versions set the final state, heat 1 and progress 1. Nothing is React state, so writing never re-renders.
- **Readers:**
  - AnvilStatic, a server component, reads only CSS. Four bar layers over a heat-0 base glow in at heat 0, 1, 2 and 3, so the bar runs heat-0 → heat-1 → heat-2 → heat-3 → white-hot. A deep-red glow gives way to the bright glow, and the sparks show only past heat 3.
  - The 3D scene polls the store every frame in `useFrame`. It never copies it into React state, and owns no timeline or ScrollTrigger.
- **Layout and mode:** ForgeStory sets `data-layout` (`corners` | `sketch`) and `data-mode` (`pinned` | `static`) on `.forge-scene`, and changes them on resize.

### Keeping the other ScrollTriggers right

- The pin is created first, in ForgeStory's layout effect, which runs before TempLanding's. It also has `refreshPriority: 1`, so it is measured first even when `gsap.matchMedia` rebuilds it after a resize or a font-height change.
- `ScrollTrigger.refresh()` runs after `document.fonts.ready`, or the query is rebuilt.
- GSAP plugins are registered once, in `gsapClient.ts`.
- **Measured** (A.5):
  - **1440 × 900:** 4 triggers and 1 pin spacer. The Features triggers start at 2043, exactly the section's top minus 85% of the viewport. Its header is hidden 60px before that point and shown 60px after it.
  - **Resizes:** after resizing to 1100 × 620, 1024 × 700 and back, the starts are exactly as expected each time (1611, 790, 2043).
  - **Navigation:** `/` → `/pricing` (client-side) → `/` leaves 0 triggers and 0 spacers on /pricing, then 4 triggers, 1 spacer, 0 stale and the same positions on `/`. The scene plays normally afterwards, and the console is clean.

### Pre-paint guard

The scene's root renders with a `forge-guarded` class:
- **Hiding:** where the fallback query says it may pin and motion is allowed, the class hides the steps, the card and its glow and sets `--forge-heat: 0`. Since A.5 it no longer applies where the sketch is the default, which never animates.
- **Lifting:** ForgeStory removes the class right after it has set its version up.
- **No JS:** a `<noscript>` style in ForgeSection lifts it.
- **Fail-safe:** if the scripts never arrive, `forge-guard-release` shows everything after 4s.

Measured with the JS bundles blocked: hidden at 1.5s, visible at 5.5s. Reduced motion: visible at once. JS disabled: all four steps and the card visible, heat 1.

## ForgeStage and the 3D anvil (Session B)

```tsx
// client/src/components/ember/forge/forgeGeometry.ts  (plain module, shared by server and client)
export const ANVIL_PATH = "M66 46 L336 46 …";      // the silhouette AnvilStatic draws and the 3D scene extrudes
export const FORGE_STAGE_MAX_WIDTH = "640px";
export const FORGE_STAGE_UNITS = { w: 640, h: 400 };
export const FORGE_STAGE_ASPECT = "640 / 400";
export const FORGE_ANVIL_LEFT = "23.594%";   // AnvilStatic's drawing box in % of the stage
export const FORGE_ANVIL_TOP = "57%";
export const FORGE_ANVIL_SPAN = "59.375%";
export const FORGE_CARD_LEFT = "53.594%";    // the forged card's centre, and its bottom on the face line
export const FORGE_CARD_BOTTOM = "31.25cqw";  // half the stage's height, in the anvil block's container units
export const FORGE_CONNECTOR_ENDS = [[205, 262], [500, 262], [141, 286], [500, 308]];  // stage units, dots just outside the anvil
export const FORGE_FINAL_HEAT = 1;
export const FORGE_SCENE_WIDTH = 1184;       // the corners' design width; FORGE_MIN_SCALE = 0.8
export const FORGE_CORNERS_FALLBACK_QUERY = "(min-width: 1060px) and (min-height: 446px) and (pointer: fine)";
// client/src/components/ember/forge/ForgeStage.tsx  ("use client")
type ForgeStageProps = { fallback: React.ReactNode };   // the only prop, required (unchanged)
// client/src/components/ember/forge/forgeHeat.tsx  ("use client")
useForgeHeat(): {
  progress: number; heat: number;          // polled every frame, never React state
  mode: "pinned" | "static"; zoom: number; // with subscribe(), notified only when these change
}
// used in client/src/components/ember/forge/ForgeSection.tsx, inside the anvil block [data-forge-anvil]:
//   <ForgeStage fallback={<AnvilStatic />} />  then  <ForgedAcademyCard />
```

The `fallback` prop is unchanged. `ANVIL_PATH` moved from AnvilStatic into forgeGeometry so the flat drawing and the 3D extrusion share one path.

### Installed (in `client/`, exact versions)

| Package | Version | Why |
|---|---|---|
| `three` | 0.186.1 | `postprocessing` accepts three below 0.187 |
| `@types/three` | 0.186.0 | matches three |
| `@react-three/fiber` | 9.8.1 | v9 is the React 19 line (peer React ≥ 19 < 19.4); 9.8.1 rather than 9.8.2, which was nine days old (decision 25) |
| `postprocessing` | 6.39.5 | bloom; peer three 0.168 to 0.186 |

`@react-three/drei` is not used: the prototype needs nothing from it. `@react-three/postprocessing` was tried and removed. Its single entry file imports its N8AO effect, and n8ao declares no `sideEffects`, so unused code rode along in the 3D chunk. ForgeBloom drives `postprocessing` directly instead.

### Structure (`client/src/components/ember/forge/`)

| File | Role |
|---|---|
| `ForgeStage.tsx` | The loader. Renders `next/dynamic(() => import("./ForgeScene"), { ssr: false })` only when allowed (see the fallback matrix), crossfades, and falls back on errors. |
| `ForgeSceneBoundary.tsx` | Error boundary: a failed chunk load or a scene crash goes back to static |
| `forgeCapability.ts` | Plain module, no three: save-data, reduced data and motion, and a hardware-WebGL probe, once per page load |
| `ForgeScene.tsx` | The `<Canvas>`: sizing, pixel ratio and zoom, pause, the performance tier, lost context, the edge fade |
| `scene/ForgeWorld.tsx` | Camera framing, the anvil group, drag to turn, strikes on click, first-frame and tier timing |
| `scene/anvilShape.ts` | `ANVIL_PATH` → `Shape` → the prototype's `ExtrudeGeometry` (depth 1.3, bevel 0.07 / 0.05 / 5, 32 curve segments, scale 70, centred) |
| `scene/Anvil.tsx` | Iron mesh and the soft contact shadow |
| `scene/HotBar.tsx` | The emissive bar and its point light, following the heat |
| `scene/Sparks.tsx` | One fixed pool of 220 points: trickle, timed strikes, click bursts |
| `scene/ForgeLighting.tsx` | The prototype's room environment (PMREM), background and fog, plus the rim, key and ambient lights |
| `scene/ForgeBloom.tsx` | postprocessing `EffectComposer` + `RenderPass` + `BloomEffect`, rendering at frame priority 1 |
| `scene/forgeColors.ts` | Reads the forge tokens once; blends between them into existing objects, so frames never allocate |

Nothing outside `ForgeScene.tsx` and `scene/` imports three. `ForgeStage` reaches it only through `next/dynamic`.

### How heat drives the scene

ForgeWorld, HotBar and Sparks read `heat.heat` (0 to 4) inside `useFrame`. Colours come from the tokens, read once with `getComputedStyle` from an element inside `.ember-forge`.

| Heat | Bar glow colour (emissive) | Bar glow and light strength | Sparks |
|---|---|---|---|
| 0 | heat-0 at strength 0: the cold bar shows its heat-0 base | 0 | none |
| 1 | heat-1 | 0.35 | none |
| 2 | heat-2 | 0.7 | none |
| 3 | heat-3 | 0.9 | the trickle starts |
| 4 | white-hot `#FFF1D6` | 1 (emissive 2.2, the prototype's) | full trickle, 22 a second, plus a hammer strike every 2.4–4s from heat 3.5 |

- **Gradient:** the bar's emissive map is the prototype's heat gradient built from the tokens (dark heat-1 ends, heat-1, heat-3, white-hot centre). The emissive colour tints it, so at heat 4 it is the prototype's bar.
- **Flicker:** the prototype's two sines on the bar and its point light, plus a strike flash.
- **Spark colours:** each spark cools heat-4 → heat-3 → heat-1 over its life, bright enough to bloom while young.
- **Clicks:** a strike's power follows the heat (`max(0.25, heat / 4)`), so a cold bar throws a few sparks.
- **Other colours:**
  - iron: `forge-line`
  - rim light: heat-2
  - key light and side environment panel: `forge-muted` (the prototype's were cool, with no token)
  - ambient: `forge-line-3`
  - clear colour, background and fog: `forge-bg`

### CSS zoom

- **Size:** the canvas measures its layout box with `resize={{ offsetSize: true }}`, which is 520 × 325 at every scale. It doesn't use `getBoundingClientRect`, which returns zoomed values and would apply the zoom twice.
- **Pixel ratio:** `min(devicePixelRatio, 1.5) × zoom` (low tier `1 × zoom`). It follows `heat.zoom` through `subscribe()` and `devicePixelRatio` through a `resolution` media query, for example when the window moves to another monitor.
  - **Measured at device pixel ratio 2:** the buffer is 780 × 487 for 520 × 325 on screen at scale 1, and 661 × 413 for 441 × 276 at 0.848, so 1.5 times the screen pixels.
  - **Measured at device pixel ratio 1:** the buffer matches the screen pixels.
- **Drag to turn (B.2):** replaces the prototype's window-wide hover tilt. R3F's event system is off (`events` returns a disabled manager); ForgeWorld uses pointer events with pointer capture on the canvas only.
  - **Mapping:** about 1:1. The yaw is the drag distance divided by the anvil's half-width on screen (`167 / 640` of the canvas's on-screen width), so a point on its front follows the pointer at any CSS zoom: 136px per radian at scale 1, 115px at 0.85, 109px at 0.8.
  - **Pitch:** the same mapping on the vertical drag.
  - **Smoothing:** a 30 ms time constant. Measured with a 60px step: 63% of the target in 30–47 ms and 90% in 74–81 ms at all four test viewports (including the polling's few milliseconds).
  - **Inertia:** a glide on release with a 0.15s decay, so it's gone within about 0.5s; none if the pointer was held still before release.
  - **Limits:** ±0.6 rad of yaw and ±0.12 rad of pitch around the rest angle (−0.25). Past them a rubber band gives up to 0.15 rad more while held (measured 0.73), then springs back on release (80 ms).
  - **Rest:** it stays where it's released, with the prototype's slow ±0.06 rad idle sway on top, and goes back to rest when the stage scrolls out of view (measured).
  - **Click vs drag:** a press that moves less than 5px before release is a click. It raycasts from client coordinates against the canvas's on-screen box and strikes from the hit point along the bar, clamped to its ends. A miss does nothing, and strikes are rate-limited to one per 250 ms. Anything longer is a turn and never strikes. Measured: a 3px click on the bar threw 70 sparks; a 40px drag from the bar threw none.
  - **Input hygiene:**
    - `preventDefault` only on `pointerdown`, which stops text selection and native drag (measured: 0 characters selected while dragging).
    - No wheel listener, so the wheel over the canvas scrolls the page (measured).
    - Cursor: `grab` over the canvas, `grabbing` while dragging. The whole canvas is the grab area, since a drag anywhere on it turns the anvil.
  - **Hint:** "Drag to turn · Click to strike", 13px body font, `forge-muted` (9.15:1), `aria-hidden`, centred under the anvil. It renders only once the 3D canvas is live, so never in the static versions.

### Layering and input

- **Inside the anvil block, back to front:** the static anvil, then the canvas (ForgeStage), then the connector SVG (`z-[1]`), then the forged card and its glow (`z-[2]`).
  - The canvas is opaque, so the connectors now sit above the stage, or it would hide their ends.
  - The card is above them and has `pointer-events: none`. It is invisible for most of the pin, and it used to swallow clicks on the bar.
- **Pointer events:**
  - Only the `<canvas>` element has `pointer-events: auto`; the stage and R3F's wrapper keep `none`.
  - The canvas has no `tabindex` and sits inside the `aria-hidden` stage.
  - No `wheel` or touch listener, no `touch-action` override, no `preventDefault`.
  - Measured: wheel events over the canvas scroll the page (y 963 → 1563).
- **Connector ends:** fixed dots just outside the anvil (see "Connectors"), so the drag never detaches them.

### Edges

The canvas clears to `--forge-bg`. At white heat, though, bloom spreads a faint haze over the whole canvas, about 2 colour levels, which outlined its box.
- **The fix:** a CSS mask fades the canvas's edges into the page (6% at the sides, 8% at the top, 5% at the bottom).
- **Measured afterwards:** pixels 3px inside and outside each edge, at heat 4 and heat 1, at all four test viewports, differ by a median of 0–1 levels, and the corners match exactly. The only larger single values are content: a connector line crossing the right edge at an angle, and the anvil's base near the bottom.

### Fallback matrix

| Trigger | Result | Verified |
|---|---|---|
| Version not pinned (sketch, static four-corner, reduced motion) | ForgeStage never renders the scene: no chunk, no WebGL context | yes: reduced motion at 1440 × 900, the sketch at 1024 × 700 and 390 × 844, touch emulation; 0 contexts, no chunk |
| Save-data or `prefers-reduced-data` | no chunk | logic only |
| No WebGL | no chunk, static anvil | yes (`--disable-webgl`) |
| Software-only WebGL (`failIfMajorPerformanceCaveat` fails) | no chunk, static anvil | yes (`--disable-gpu`, Microsoft Basic Render Driver) |
| Chunk fails to load, or the scene throws | the error boundary returns to static for the page view | logic only |
| `webglcontextlost` while mounted | static immediately, the canvas unmounts, no retry | yes (forced with `WEBGL_lose_context`) |
| Leaving the pinned version on resize | unmounts back to static | yes |
| Unmount (navigation) | releases the context, which fires `webglcontextlost`; a disposing flag keeps that from counting as a failure | yes: back on `/` the scene comes back |
| Stage off-screen, tab hidden | `frameloop="never"`, resumes cleanly | yes: about 1,270 draw calls a second on screen, 0 scrolled away, 0 with the tab hidden |

- **When the chunk is fetched:** only after the visitor's first scroll (or straight away on a page that opens scrolled), then once an IntersectionObserver with a one-viewport margin sees the stage, then at idle (`requestIdleCallback`, with a 200 ms timeout where it's missing).
  - Without the scroll gate, the 1440 × 900 first load fetched three, because the stage's top edge sits at the fold.
- **Crossfade:** the canvas fades in over 400 ms after its first rendered frame. Then the static anvil gets `visibility: hidden` but stays mounted and keeps following `--forge-heat`.

### Quality tier

- **Full** (start): pixel ratio `min(devicePixelRatio, 1.5) × zoom`, bloom (intensity 1.6, threshold 0.6, mip-map blur), 4× multisampling, 220 sparks.
- **Low:** pixel ratio `1 × zoom`, no bloom (the bar's own emissive glow stays), 110 sparks.
- **The switch:**
  - After a 5-frame warm-up, ForgeWorld averages the next 60 frame times, ignoring gaps from a paused loop.
  - Above 20 ms it drops to low for the rest of the page view; it never switches back up.
  - The current tier is exposed as `data-forge-tier` on the canvas wrapper.
- **Measured:** this machine's Intel UHD 610 (headless Chrome, real GPU) stays **full** at 1440 × 900 and 1358 × 602. With the CPU throttled 8× it drops to **low**.

### Cleanup

- **Disposal:** R3F disposes what JSX creates. Everything built by hand is disposed on unmount: the extruded geometry, the bar, shadow and spark textures, the spark buffers and material, the PMREM environment and its room, and the bloom composer.
- **WebGL contexts:** the capability probe's throwaway context is released at once.
  - Strict Mode in dev creates no extra context (2 created, 1 released = 1 live).
  - **`/` → `/pricing` → `/`:** 0 live contexts and 0 pin spacers on /pricing, then 1 live context (3 created, 2 released) and 1 pin spacer back on `/`.

### Bundle

Measured on production builds.
- **Before and after:** the scripts each prerendered page references up front, before (the A.5 commit, built in a temporary worktree) and after (this session).
- **Runtime:** a production server, recording every script loaded while the page loads and after scrolling into the scene.

| Page | Before (A.5) | After (Session B) |
|---|---|---|
| `/` | 11 scripts, 249.4 kB gzipped | 12 scripts, 252.0 kB gzipped (+2.6 kB: the loader) |
| `/pricing` | 9 scripts, 212.1 kB | identical |
| `/academies` | 10 scripts, 232.4 kB | identical |
| `/admin` | 9 scripts, 205.3 kB | identical |

- **The 3D chunk:** three.js, R3F and postprocessing in one chunk, 965 kB raw, 252 kB gzipped. Only `/`'s `react-loadable-manifest.json` references it, which is how `next/dynamic` finds it; no page's HTML preloads it.
- **At runtime:**
  - The first load of `/` at 1440 × 900, 1358 × 602 and 1100 × 620 downloads no three.
  - Scrolling into the pinned scene downloads that one chunk (254 kB transferred).
  - `/pricing`, `/academies`, `/admin` and `/academies/cood` never download it.

### Stage units

Origin top-left; 1 unit = 1px at a 640px stage; everything scales by `stage width / 640`.

| Element | x | y |
|---|---|---|
| Stage | 0–640 | 0–400 |
| AnvilStatic drawing box (SVG viewBox 0 0 380 160) | 151–531 | 228–388 |
| Anvil silhouette (SVG x 2–336, y 46–158) | 153–487 | 274–386 |
| Anvil face line (SVG y 46, x 66–336) | 217–487 | 274 |
| **Hot bar** (SVG rect x 112, y 30, 160 × 14, rx 3) | 263–423 (centre 343) | 258–272 |
| **Forged card** (HTML, `clamp(140px, 40%, 208px)` wide) | centred on 343; 215–471 at a 520px stage | bottom at 200 (half the stage); top ≈ 10 at a 520px stage |
| Connector end dots (steps 1–4) | 205, 500, 141, 500 | 262, 262, 286, 308 |

SVG → stage mapping: (x, y) → (151 + x, 228 + y).

**3D framing:**
- The camera is the prototype's: fov 32, at (0, 1.5, 9), looking at (0, 0.3, 0).
- A view offset then places the bar's centre at stage (343, 265) at the rest turn (−0.25 rad).
- The anvil group is scaled to 0.86 so its base clears the stage bottom.
- At rest the 3D bar ends, horn tip and heel project within a few units of the flat drawing's points.

## Removed in A.3, and why

- **Anvil in the hero** (the forge block, `--forge-card-w`, the anvil spacer): the hero returned to the old two-column layout.
- **Hot seam on the COOD card:** the card no longer stands on the anvil.
- **Side example academies and their "Examples" captions** (Atlas Languages, Studio North): fictional tenants with no place in the two-column hero.
- **Fire stream** (EmberNav's `stream` prop, `.forge-stream`, `.forge-drop`) and **drip and splash** (`.forge-drip-drop`, `.forge-splash`): they carried the fire from the logo onto the card on the anvil.
- **`hero/LightCone.tsx`**, replaced by the old hero's warm radial glow, and **`forge-flicker`**, which only it and the A.2 face glow used.
- **`hero/ForgeStages.tsx`** and **the old "How it works" section in TempLanding** (`id="platform"` and its GSAP code): replaced by ForgeSection.
- **`FORGE_STAGE_WIDTH`, `FORGE_BELOW_FACE`, `FORGE_ANVIL_WIDTH`, `FORGE_SIDE_OFFSET`:** all derived from the card width.
- `--forge-heat-0` was removed here too and restored in A.4.

## Decisions (approved)

1. Academy layout gets `generateMetadata` (title = academy name, no icon). /admin and /admin/login get the flame icon (via the group) and the "Admin" title.
2. The nav's and footer's "How it works" links go to `/#how`, which is ForgeSection. The old strip and the old `#platform` section are gone.
3. EmberGrain removed from `/` only; it stays on /pricing and /academies.
4. Copy: "Spaced repetition review" became "floors that unlock in order", and the "Flexible plans" feature card became "Your own branding". Preview shows 320 XP, +50 XP, NEW RANK · Debugger, label "Focus streak".
5. Pricing: only "Get started" renamed to "Request early access". "Get in touch", "Talk to us" and the plan lines are untouched.
6. Components in `components/ember/`, pages in the `(ember)` route group, moved with `git mv` in their own commit.
7. Contrast fixes: locked floors `#756B61` → `#8A7F74` (4.78:1 on the rendered `#17110D` panel); the deep-red step colour `#C9553A` → `#D9654A` (5.62:1 on `#0B0806`), used since A.4 for "250°C".
8. Every CTA says "Request early access" and points to `/#book` (the inquiry form's existing id).
9. (A.2) The rank card is folded into the COOD card as one row, plus "Jimmy, AI tutor: Ready for the next floor?". The card shows 3 floors: 2 locked, 1 open.
10. (A.3) Hybrid hero: the old hero's layout, warmth and message, with the COOD card on the right and no anvil.
11. (A.3) The primary CTA uses the old orange gradient and glow (see the rule under Tokens).
12. (A.3) "How it works" is ForgeSection, with the owner-journey copy and the subline "Four steps from what you teach to your own academy on Ember."
13. (A.4) "How it works" is a pinned, scroll-driven forging scene on desktops with a fine pointer. Its A.4 size rule (1200 × 624 minimum, stacked below) was replaced by scale-to-fit in A.5 (decision 20).
14. (A.4) Steps are labelled with forging temperatures, and step 4's title is "Students learn and come back". Since A.5 the label is the small "Raw · 20°C" line (decision 22).
15. (A.4, moved in B.2 by decision 32) A generic "Your academy" card ("Your first path", Floor 1 open, Floors 2–3 locked) stands on the face over the cooled bar, with a warm CSS glow as it lands.
16. (A.4) Step 1 is already visible when the pin starts (it fades in as the section approaches), and the pin opens with the heat rising toward step 2.
17. (A.4, replaced in A.5 by decision 21) The stacked layout that revealed each step as it entered.
18. (A.4) One shared heat store (progress and heat), written by the GSAP timeline, read by CSS now and by the 3D scene later.
19. (A.4) The hero's label moved under the CTAs as a signature line. One container and one centred heading style across the landing. Em dashes in the landing copy were replaced:
    - "…earn their way through it: XP, AI tutor, leaderboard included."
    - "…a Pomodoro timer, built in from day one."
    - "Rankings scoped to each academy: students compete within their own school."
    - "A gamified coding academy: six paths, floors that unlock in order, an AI tutor."
    - "…and start teaching, all inside your own space on Ember."
20. (A.5) The pinned scene scales to fit instead of falling back. The four-corner composition keeps its full-size design and is scaled uniformly with CSS zoom, never above 1, and pins whenever it fits at 0.8 or more, with a fine pointer and no reduced motion. Thresholds come from the measured full-size height (497px) and are recomputed on resize.
21. (A.5) Below that, on every touch screen, and under reduced motion when it doesn't fit, a static sketch: steps 1–2 side by side above a smaller anvil (about 65%) with the card, 3–4 below, connectors drawn, no animation, 15/13px type on phones. With reduced motion on large screens, the four corners in their final state.
22. (A.5) Step labels: a dot in the step's heat colour, then "Raw · 20°C", "Heat · 1,200°C", "Shape · 900°C" or "Temper · 250°C" in IBM Plex Sans 13px, `forge-muted`. Titles lead each step at 18px in the corners.
23. (B) Clicks strike only when they hit the anvil or the bar, with the burst at the hit point along the bar.
24. (B) The prototype's cool key light and cool environment panel use the warm `forge-muted` token.
25. (B) Versions: `three` 0.186.1, `@react-three/fiber` 9.8.1, `postprocessing` 6.39.5, `@types/three` 0.186.0.
26. (B) Software-only WebGL stays static.
27. (B) The anvil rests at −0.25 rad (the prototype: −0.45).
28. (B) The quality tier comes from measured frame times (the first 60 frames above 20 ms on average drop to low for the page view), not from the core count.
29. (B) The canvas's edges fade into the page, so its bloom haze shows no box.
30. (B.2) Drag to turn replaces the hover tilt: about 1:1, light smoothing under 80 ms, a short glide, ±0.6 rad yaw and ±0.12 rad pitch with a rubber band, back to rest when scrolled away. A press under 5px is a click that strikes.
31. (B.2) The connectors end on dots at fixed points just outside the anvil; the moving tails are gone.
32. (B.2) The forged card rises to above the anvil (bottom at half the stage's height) in every version, with a warm underside, so the bar, glow and sparks stay visible.
33. (B.2) On landing in the pinned scene the card's border cools heat-3 → heat-2 → heat-1 → normal over 1.5s, resetting when scrolled back above and replaying on the next landing. A small flame hallmark sits in its bottom-right corner. Static versions show the cooled card with the hallmark.
34. (B.2) "Drag to turn · Click to strike" shows under the anvil only while the 3D scene is live.

## Deviations from HANDOFF / hero-reference.html

- **Display font:** Big Shoulders with `opsz` pinned to 72 instead of "Big Shoulders Display", which no longer exists as a family. The h1 keeps the display font, uppercase, rather than the old hero's sentence-case bold sans.
- **Primary button:** the old orange gradient instead of the hottest heat colour (decision 11). The chamfer is on an inner span and the glow is a `drop-shadow` on the link, which follows the cut; the focus outline sits on the unclipped link.
- **Intro animation:** the reference has none. A short CSS intro was added (copy, CTAs, signature and card fade up; the h1 only rises and never starts hidden; the gradient words flare). It is disabled under reduced motion.
- **Navbar breakpoints (HANDOFF is silent):** full links from 1280px. From 768 to 1279px: wordmark, centred mark, the bordered CTA, and a Menu toggle holding the links. Below 768px the CTA also moves into the menu. The nav is still not sticky.
- **Scene layout:** in the four-corner layout the right-hand steps stay left-aligned for reading; their connectors start at the left end of their top border. The A.3 glow over step 4's border is gone. The section heading's `5vw` clamp is overridden to its 60px full size inside the corners, so the design is fixed and scales as a whole.
- **Path label:** reads "FRONTEND DEV · THE TOWER". "Frontend dev" is the real COOD path name; "The tower" is still mockup wording.
- **Contrast:** the colours listed under decisions 7 and 14.
- **3D anvil, against forge-3d-reference.html:**
  - **No molten drops:** there is no logo stream any more.
  - **No floor plane:** its lighter colour would outline the canvas; the soft contact shadow stays.
  - **Page-coloured background:** the background and fog are `--forge-bg` instead of the prototype's gamma-lifted brown. The prototype applies a gamma pass to everything, background included, so its iron and floor read lighter. The lights were retuned (three's physical light units since r155, ×π) so the iron reads as dark worked metal with warm rims.
  - **No tone mapping (`flat`):** the prototype had none.
  - **Bloom:** postprocessing's mip-map `Bloom` (intensity 1.6, threshold 0.6, radius 0.7) instead of three's `UnrealBloomPass` (1.05 / 0.72 / 0.55). Tuned by eye.
  - **Heat-driven bar:** its emissive colour and strength follow the heat; at heat 4 it is the prototype's gradient.
  - **Timed strikes:** only from heat 3.5; the trickle only past heat 3.
  - **Framing:** the camera is fitted to the 1.6:1 stage with a view offset, and the anvil group scaled to 0.86 so the base fits.
  - **Clicks:** only hits on the anvil or bar strike, rate-limited to one per 250 ms.
  - **Turning:** drag to turn instead of the prototype's hover tilt (decision 30).

## Open items and placeholders

- `TODO(placeholder)` in `hero/AcademyShowcase.tsx`:
  - COOD floor names (the real ones exist only in the database; seeded floors are "Floor 1").
  - The XP, streak and progress numbers.
  - "The tower".
- **Border colours elsewhere on Ember pages:** the global `* { border-color }` rule still overrides the remaining `border-*` colour classes on Ember pages. Examples: `border-white/10` in the COOD strip, the footer and /pricing, and `border-[#2E2620]` plus `focus:border-[#FF8A3D]` in InquiryForm and the admin login, whose focus border therefore never shows. Extending the forge.css rule to them would fix it.
- **Session B, not verified:**
  - real devices, Safari and Firefox (only headless Chrome on this machine's Intel UHD 610, plus software rendering)
  - save-data and `prefers-reduced-data` (logic only, not emulated)
  - a failing chunk load (the error boundary's path)
  - frame timing in a headed browser, where the tier measurement may differ from headless
- **Session B, console in dev:** `THREE.Clock: This module has been deprecated` comes from inside R3F 9.8.1; ANGLE prints shader-precision notes for the bloom shaders. Neither appears in production.
- **Not verified:**
  - real touch devices and Safari
  - Firefox's `zoom` (it shipped in Firefox 126); only Chrome was measured
  - a classic 15px desktop scrollbar (headless hides scrollbars; the width threshold leaves 16px for one)
  - enlarged default text sizes. The full-size height is measured live, so the thresholds follow it, but the CSS fallback before JS uses the default-font numbers.
- /pricing's own copy still has an em dash ("Tell us about your academy — we'll shape a plan around it."), outside the landing copy this pass covered.
- The lower sections (features, COOD strip, form, footer) still use the legacy `emberTheme.ts` colours and rounded shapes. They are slated for the forge redesign later.
- `ember-mark-three-tongues.svg` stays in this folder for a future "three roles" section.
- Out of scope, reported only:
  - The academy sidebar (`components/app/Sidebar.tsx`) and the academy login/register pages still hard-code an "E" mark and "Ember / Learning space". Students see Ember there.
  - /pricing still lists "Unlimited students" and "Priority AI tutor access".
  - Ember's scrollbar hover colour reads `--color-primary`, so it can show the last academy's colour after client-side navigation.
