# Ember forge redesign: plan and decisions

Session A (done on branch `redesign/forge`): logo, favicon, navbar, hero layout with a static anvil, clean-up.
Session A.2 (done, superseded by A.3): the academies stood on the anvil in a compact hero.
Session A.3 (done): hybrid hero (the old hero's two-column layout, warmth and message, with the COOD card and no anvil) and a forge "How it works" section that holds the anvil.
Session A.4 (done): "How it works" became a pinned, scroll-driven forging scene with one shared heat value; the hero label became a signature line; one container and one heading style across the landing.
Session A.5 (done): the pinned scene scales to fit (zoom, down to 0.8) instead of falling back; below that, a static sketch; quiet stage and temperature labels.
Session B (done): the React Three Fiber anvil inside `ForgeStage`, driven by the shared heat, in the pinned version only.
Session B.2 (done): drag to turn the anvil, fixed connector ends, the forged card raised above the anvil with a cooling edge and a flame hallmark.
Session C (done): the lower sections. "One academy, three roles" around the three-tongue flame, with a small branding demo; the request section in two columns; the forge footer. The features cards, the COOD strip and TempLanding are gone.
Session D (done): parked fixes. Academies show their own identity everywhere (no Ember, no COOD); emails name the academy and link from APP_URL; Ember pages no longer take academy colours; one honest plan on /pricing; a script to hand COOD's seeded content to an instructor; dead code (hints, refreshers, review fields, duels) and the last lint errors removed.
Session E (done): /academies in the forge style, each card glowing in its academy's own colour; the public GET /academies serves public fields only.
Session F (done): neutral academy defaults (no COOD tagline or subject) with fallbacks and a reset script; /academies cached with 60-second revalidation.
Session G (done, branch `feature/academy-landing`): each academy builds its own landing hero (location, background presets or an uploaded image, icons) from its settings; neutral theme defaults; COOD keeps its look through its own saved data (migration script).
Session H (done): public academy paths for logged-out visitors, dark path cards with the path colour as an accent (a swipeable row on phones), the phone hero and navbar, hero text contrast derived from each theme.

HANDOFF.md stays the source of truth for visuals and copy, except where a decision below overrides it. This file records how it was wired into the repo and what was decided.

## Routes and file layout

Ember-side pages live in the `(ember)` route group. URLs did not change.

```
client/src/app/
  (ember)/layout.tsx          server: next/font (3 families), forge.css, Ember metadata + icons, .ember-forge wrapper
  (ember)/forge.css           forge tokens, the border-colour fix, keyframes, the scene layouts, the pre-paint guard, reduced-motion rules
  (ember)/page.tsx            /  : EmberNav → ForgeHero → ForgeSection → RolesSection → RequestSection → EmberFooter
  (ember)/pricing/page.tsx    /pricing  server: one early-access plan (Session D)
  (ember)/academies/page.tsx  /academies  server: the directory from the public GET /academies, ISR every 60s (Sessions E, F)
  (ember)/academies/error.tsx client: the calm "isn't available" note when the API is down and nothing is cached
  (ember)/admin/layout.tsx    title "Admin" for /admin and /admin/login
  (ember)/admin/page.tsx, (ember)/admin/login/page.tsx
  academies/[academySlug]/**  academy surface, OUTSIDE the group (only layout.tsx touched: generateMetadata)
  globals.css                 unchanged except one additive @theme inline block

client/src/components/ember/
  EmberLogo.tsx         flame mark, variant "heat" | "mono", per-instance gradient id (useId)
  ForgeButton.tsx       chamfered primary (old orange gradient + glow) / bordered secondary, focus ring survives the clip; exports CHAMFER_14
  EmberNav.tsx          server, no props
  EmberNavMenu.tsx      client disclosure below xl
  EmberFooter.tsx       server, shared by /, /pricing, /academies; forge tokens, its rules inside the shared container
  emberTheme.ts         legacy TS colour constants + NAV_LINKS, EARLY_ACCESS_*, EMBER_CONTAINER, FORGE_FOCUS
  SectionHeading.tsx    centred display heading + subline, shared by every landing section and /pricing; `as` = h2 (default) or h1
  gsapClient.ts         client: registers ScrollTrigger, DrawSVGPlugin and useGSAP once; import GSAP from here
  InquiryForm.tsx       client: the request form (fields, validation and request unchanged), forge tokens
  academies/AcademyCard.tsx    server: one directory card (initial mark, name, subject, tagline, "Visit academy")
  academies/academyColors.ts   plain module: hex validation, the hover colour with its contrast fallback, the mark's gradient and text colour
  roles/RolesSection.tsx    server: "One academy, three roles", id="roles": heading, flame, the three roles
  roles/ThreeTongues.tsx    server: the three-tongue mark as inline SVG (tokens only); exports ROLE_TONGUES and Role
  roles/RolesFlame.tsx      client: lights the tongues once on first view (IntersectionObserver)
  roles/BrandingDemo.tsx    client: the owner's mock academy screen and its four colour swatches
  request/RequestSection.tsx  server: id="book": heading, "What happens next" beside the form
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

**Border colours:** `globals.css` has `* { border-color: var(--color-border) }` outside any cascade layer. Unlayered rules beat every Tailwind utility, so `border-forge-*` and `border-[#…]` classes never applied. forge.css fixes this on Ember pages only: `.ember-forge [class*="border-forge-"] { border-color: revert-layer }`, so any element with a `border-forge-*` class gets its utility colour back. The scene's step borders are plain CSS (`border-top: 3px solid var(--forge-step-heat)`), which outranks the global rule. Other `border-*` colour classes on Ember pages are untouched and still render `#2E2E2E`; see open items. Since Session C the inquiry form uses `border-forge-line-3`, `hover:border-forge-heat-0` and `focus:border-forge-heat-2`, so its focus border shows (measured: `rgb(232, 100, 30)` on focus).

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

- **`EMBER_CONTAINER`** (`mx-auto w-full max-w-[1280px] px-6 md:px-12`, in emberTheme.ts) is used by the nav, the hero, "How it works", the roles, the request section and the footer. Measured content left edge: x 128 for all of them at 1440, x 87 at 1358 and x 24 at 390. On /pricing and /academies the footer now lines up with the nav (x 128 at 1440); their centred content is unchanged.
- The lower sections keep their divider line on an inner `border-t border-forge-line` div, as "How it works" does, so the lines span the content width. Since Session C the footer does the same.
- **`SectionHeading`**: centred h2 in Big Shoulders black, uppercase, `clamp(40px, 5vw, 60px)`, with a centred 17px `forge-muted` subline (max 560px). Used by "How it works", "One academy, three roles" and "Ready to build your academy?".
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

ForgeSection renders the scene in its **final state** (all four steps, the card, heat 1). ForgeStory then lays it out and plays it. Screen readers get all four steps in every version: the animation changes only opacity, transforms, SVG stroke drawing and the heat variables, never `visibility`, `display` or layout. Nothing in the scene is focusable (measured: 0), so Tab goes from the hero's CTAs straight to the branding demo's swatches and can't get stuck in the pin.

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

- Since Session C the page's only ScrollTriggers are ForgeStory's: the approach and the pin. The roles flame uses an IntersectionObserver, which doesn't depend on scroll positions, and the request section and footer have no entrance animations.
- The pin keeps `refreshPriority: 1`, so it is measured first even when `gsap.matchMedia` rebuilds it after a resize or a font-height change, should a later trigger ever be added.
- `ScrollTrigger.refresh()` runs after `document.fonts.ready`, or the query is rebuilt.
- GSAP plugins are registered once, in `gsapClient.ts`.
- **Measured** (A.5):
  - **1440 × 900:** 4 triggers and 1 pin spacer. The Features triggers start at 2043, exactly the section's top minus 85% of the viewport. Its header is hidden 60px before that point and shown 60px after it.
  - **Resizes:** after resizing to 1100 × 620, 1024 × 700 and back, the starts are exactly as expected each time (1611, 790, 2043).
  - **Navigation:** `/` → `/pricing` (client-side) → `/` leaves 0 triggers and 0 spacers on /pricing, then 4 triggers, 1 spacer, 0 stale and the same positions on `/`. The scene plays normally afterwards, and the console is clean.
- **Measured** (Session C):
  - **1440 × 900:** 2 triggers, 1 pin spacer, 0 stale; the pin runs 558 → 1908. 10px past its end, the roles section starts exactly at the scene's bottom (gap 0, progress 1).
  - **1358 × 602:** corners, pinned at zoom 1; 2 triggers, 1 spacer; the pin runs 558 → 1461; gap 0 after it.
  - **Resizes:** 1100 × 620 pins (2 triggers); 1024 × 700 is the static sketch (0 triggers, 0 spacers); back at 1440 × 900 the starts are the same as on load.
  - **Navigation:** `/` → `/pricing` → `/`: 0 triggers and 0 spacers on /pricing, then 2 triggers, 1 spacer and 0 stale on `/`; the scene plays (75% into the pin, all four steps shown). Console clean.
  - No sideways scroll at 1440, 1358, 1100, 1024 or 390.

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

## Three roles, the request and the footer (Session C)

### Copy, checked against the app

Every sentence was checked against the code. Change the copy only after checking again.

- **Heading:** "One academy, three roles". **Subline:** "Owners shape it, instructors fill it, students climb it."
- **Owner, "Run your academy":** "Set your academy's colors and tagline, add your instructors, and give your AI tutor its own name and personality."
  - Colours and tagline: `PUT /academies/settings` (owner only, `updateAcademySettingsSchema`). The academy **name** isn't in that schema, so the copy doesn't offer it.
  - Instructors: `POST /instructor/create-instructor` (owner only). AI tutor: `aiTutorName`, tone, formality, humour and a custom description.
  - "Your students only ever see your academy." was dropped: the academy sidebar still shows "Ember / Learning space". It can come back once the sidebar stops showing Ember (see open items).
- **Instructor, "Build the paths":** "Create paths and floors, then write lessons, checkpoints and one-to-ones that the AI grades. Reorder floors and lessons by drag and drop. No code."
  - One-to-ones are the `written` lesson type, graded by `evaluateWritten`; checkpoints are the quizzes.
  - Only floors and lessons can be dragged (`PathFloorsEditor`, dnd-kit), not paths, hence not "everything".
- **Student, "Climb floor by floor":** "Unlock floors in order, earn XP and ranks, ask the AI tutor when stuck, focus with a Pomodoro timer and see where you stand on the leaderboard." All five exist.
- **Request:** heading "Ready to build your academy?", subline "Tell us what you teach and who it's for."
- **What happens next:**
  1. "We read your request."
  2. "If it's a good fit, we open your academy and email you your owner account." Requests can be declined, so it doesn't promise acceptance. On acceptance `acceptInquiry` creates the owner and emails the login details.
  3. "You add your instructors and start building."
- No response times are promised. The form's own success text ("We'll reach out about {academy} shortly.") is unchanged.

### Three roles (`roles/`)

- **Layout:** the centred heading, then the flame (120px wide), then three columns from 1024px with thin vertical `forge-line` rules between them (no cards, no boxes). Below 1024px the roles stack under the flame with thin horizontal rules.
- **Role style:** the "How it works" step-label style, a heat-3 dot then "Owner" in 13px `forge-muted` (no uppercase, no mono). Then the title in 20px semibold `forge-text`, and the text in 15px `forge-muted`.
- **Tongue → role:** in the subline's order and by position: the left tongue is the owner, the tallest middle tongue the instructor, the right tongue the student.
- **Flame:** `ThreeTongues` inlines the SVG. The bar is `forge-line-3`. Each tongue has a dim `forge-heat-1` base and a lit copy, a heat-4 → heat-3 → heat-2 gradient (hottest at the base, as in the main mark) with a soft SVG blur glow.
  - **Rest:** every lit copy at opacity 0.6, evenly lit.
  - **Hover:** hovering a role, or focus inside it (only the owner's column has focusable controls), brings its tongue to 1 over 0.25s. Pure CSS with `:has()` on `.forge-roles`. The instructor and student text isn't made focusable.
  - **First view:** `RolesFlame` sets `data-flame="armed"` on mount (tongues dim), then `"lit"` once the flame is fully in view. Each tongue plays 0 → 1 → 0.6 over 0.9s, 0.18s apart, left to right. The fill is `backwards` only, so the rest and hover rules apply afterwards. It never replays (measured: no animations when scrolled back).
  - **Reduced motion, or no JS:** no arming, no sequence, no transition; evenly lit at 0.6 (measured: 0.60/0.60/0.60, 0 animations). Hover still brightens, instantly.
- **Branding demo** (`BrandingDemo`, in the owner's column, at most 280px wide):
  - **Content:** a mock academy screen: a square mark and "Your academy", a "Leaderboard" nav item with an accent bar, a progress bar at 60% with no number, and a "Continue" button. Below it, "Try a color" and four round swatch buttons. No names, no numbers.
  - **Colour:** in a local `--demo-primary` (and `--demo-on-primary` for the button text) on the demo's own wrapper. It never writes to `<html>` or the academy theme variables (measured: `<html>` has no style attribute after every click). 0.2s colour transitions, none under reduced motion.
  - **Presets** (demo colours standing for a tenant's own; the button text is whichever of `forge-ink` or `forge-text` passes AA):

    | Swatch | Hex | Button text | Measured |
    |---|---|---|---|
    | Amber (default) | `#F59E0B` | forge-ink | 8.82:1 |
    | Violet | `#7C3AED` | forge-text | 4.60:1 |
    | Teal | `#0D9488` | forge-ink | 5.06:1 |
    | Crimson | `#B91C1C` | forge-text | 5.23:1 |

    Crimson is Tailwind's red-700: the brighter `#DC2626` fails with either text colour (about 3.9:1).
  - **Accessibility:** the swatches are `<button>`s, 24px, in a `role="group"` labelled by "Try a color". Each is named ("Amber", …) with `aria-pressed`. The pressed one has a light ring; the focus ring is `FORGE_FOCUS` (2px `forge-text`, offset 4). The mock is `role="img"` named "An academy screen in amber" (and so on).

### Request section (`request/RequestSection.tsx`, `id="book"`)

- The centred `SectionHeading`, then two columns from 1024px (5fr / 7fr, 64px gap): "What happens next" on the left, the form on the right. Below 1024px the steps sit above the form.
- **Steps:** an `<ol>`. The numbers are Big Shoulders 28px black, rising through the heat scale (heat-2, heat-3, heat-4) and `aria-hidden`, since the list numbers them. The text is 15px `forge-muted`, with thin `forge-line` rules between the steps.
- **Form** (`InquiryForm`): styling only. Its fields, validation, request, success and error logic are unchanged.
  - Square fields on `forge-panel` with a `forge-line-3` border, heat-0 on hover, and a heat-2 border plus a 1px heat-2 ring on focus.
  - Labels `forge-muted`, "(optional)" `forge-quiet`, placeholders `forge-quiet`.
  - The submit button is the primary chamfer (gradient, `forge-ink`, glow, `FORGE_FOCUS` on the unclipped button). "Sending..." is unchanged.
  - The error box uses heat-1 and gained `role="alert"`. The success panel uses forge tokens.
  - The form no longer centres itself at 576px; its column sets the width.

### Footer

Same structure, links and flame:
- The rules sit inside the shared container.
- Column labels are 13px semibold `forge-text` (no uppercase mono).
- Links are `forge-muted`, heat-4 on hover, with `FORGE_FOCUS`; "Request early access →" is heat-3.
- The copyright is `forge-quiet`.

It also changes /pricing and /academies.

### Removed

- `TempLanding.tsx`: the "Built for real academies" cards (and their `onMouseEnter` styling), the "Running on Ember" COOD strip and its GSAP reveals. Nothing linked to `#features`.
- `ORANGE` in emberTheme.ts (already unused). The other legacy constants are still used by /pricing, /academies and the admin pages.

### Contrast (measured on the rendered page, 1440 × 900)

- `forge-muted` text (sublines, role labels and text, steps, form labels, footer links): 9.15:1.
- `forge-text` (titles, "What happens next", footer labels): 16.13:1. On the demo's panel: 15.11:1; on its nav item: 12.62:1.
- "(optional)" and the copyright in `forge-quiet`: 6.42:1.
- Step numbers: 5.97:1, 8.52:1 and 13.92:1.
- "Request early access →" in the footer: 8.52:1.
- The submit button: `forge-ink` on the gradient is at least 6.19:1 (computed at its darkest end, `#FF5E1A`).

## Session D: tenant isolation, emails, pricing, clean-up

### Students only ever see their academy

- **Sidebar, login, register:** the academy's initial (`lib/academyInitial.ts`: first character of the name, upper-cased, emoji-safe) on the existing primary → secondary theme gradient. The sidebar shows the academy name in `text-text` with no subtitle. Measured: COOD "C" / "COOD", Physics "P" / "Physics", each on its own theme; no "Ember" or "Learning space" on either.
- **The tutor's name** (`lib/tutorName.ts` on the client, `tutorDisplayName` in `buildTutorPrompt.ts` on the server): the owner's `aiTutorName` once the tutor is configured, otherwise "Tutor". It's used in the chat panel's header, placeholder and error, the button's and panel's aria-labels, the chat responses and the rate-limit message (which looks the academy up only when the limit is hit). Measured: COOD "Jimmy", Physics "Tutor".
- **COOD-only strings** on other academies: "student@cood" in the academy hero is now `student@{slug}`; the atmosphere's "const cood = () =>" uses the slug as an identifier (`tech-pixou` → `techPixou`); the instructor form's placeholder is "instructor@example.com"; the settings page's "Highlighted word" placeholder is the academy's own name.
- **Search** of `app/academies/[academySlug]/**`, `components/app/**`, `components/academy/**`, `components/instructor/**`, `lib/**` and the emails: no visible "Ember" remains for students. Left alone: "Your learning space" on the student dashboard (generic wording, not a brand); the owner welcome email says Ember (owners sign up with Ember); `localStorage` keys. So "Your students only ever see your academy." is back in the owner's role.

### Emails (`server/src/emails/templates.ts`)

- **`APP_URL`** (`server/src/config/appUrl.ts`, imported first by `index.ts`): the web app's public URL, no trailing slash. Unless `NODE_ENV` is exactly "development", a missing or non-http(s) value stops startup with a clear message; in development it falls back to `http://localhost:3000` with a warning. The effective value is logged at startup. Documented in `.env.example`. Measured: unset/production, unset/unset, `ftp://x` and "not a url" throw; staging and production with a URL start; development without one falls back.
- **Templates** are pure functions returning `{ subject, html, fromName }`, so they can be rendered without sending. Every value is HTML-escaped and subjects and sender names are one line.

| Email | Sender | Subject | Link |
|---|---|---|---|
| Instructor invite | "{Academy name}" <ember@pixou.tech> | You've been invited to teach on {Academy name} | `{APP_URL}/academies/{slug}/login`, "Log in to {Academy name}" |
| Owner welcome (inquiry accepted) | "Ember" <ember@pixou.tech> | Your academy is accepted at Ember | `{APP_URL}/academies/{new slug}/login`, "Log in to {Academy name}" |

These are the only two emails the server sends. Rendered for COOD and Physics with a dummy base URL; nothing was sent.

### Ember pages and academy colours

`AcademyProvider` writes `--color-*` onto `<html>` and they linger after client-side navigation. forge.css now sets everything globals.css takes from them, for Ember pages only (`:root:has(.ember-forge)`): selection, the body's background and text, the default border colour, and the scrollbar. The scrollbar rules stay bare, because Chrome ignores a qualified hover on the viewport's scrollbar; they read Ember-only variables that fall back to exactly what globals.css uses. Measured after Physics → `/` and `/pricing` client-side: track `#0B0806`, thumb `#3A2E25`, hover `#E8641E`, selection heat-2 on ink, body forge-bg; Physics itself, before and after, unchanged (hover `#DECACA`).

### Borders

The admin login's fields use `border-forge-line-2` and `focus:border-forge-heat-3` plus a 1px ring (measured `#FF8A3D` on focus). Its error box, and /academies', take their red border inline, since globals.css overrides border colour classes.

### /pricing

One plan: the h1 "Early access: free", the short text, an "Included" panel with six lines (all true today), the primary "Request early access" → `/#book`, and "Paid plans will come later, and we'll tell you before anything changes." No GSAP, grain or sparks; a server component titled "Pricing · Ember". Contrast 8.57:1 and up.

### Scripts (not run against Atlas)

- `npm run reassign:seeded-content -- --dry-run` (`INSTRUCTOR_EMAIL` required): hands COOD's paths and lessons owned by COOD's owner (`academy.ownerId`) to the instructor found by email **and** COOD's academyId **and** role. `updatedAt` is kept. Tested on a throwaway local MongoDB seeded by the repo's seed scripts: 6 paths and 7 lessons reassigned; a same-email instructor in another academy untouched; a second run changes nothing; an unknown email exits 1.
- `npm run cleanup:legacy-fields -- --dry-run`: removes fields no schema reads any more (the learning state left on users; `duelRecord`, `lastReviewDate` and the floor fields on student profiles; `hintsUsed`, `needsReview`, `reviewAt` on progress). It refuses to run if any listed field is still in a schema. Written and typechecked, not run anywhere.

### Removed code

- The hint system: `hintsUsed` on progress, its validation, its scoring path and the tutor rule "If hintsUsed >= 2…". The client always sent 0.
- `GET /progress/refreshers` (no client used it) and the tutor-prompt line "Memory refreshers bring concepts back…".
- `needsReview`, `reviewAt` and `getReviewInterval`; only the refreshers endpoint read them.
- `duelRecord` and `lastReviewDate` on student profiles, and the duel mentions.

### Lint

All four errors fixed; `eslint src` reports none.
- **PomodoroWidget:** the interval keeps its own count and the tick that reaches zero clears the interval and finishes, so a session completes exactly once. It still counts ticks, as before, so a hidden tab (throttled by the browser) runs slower, as before. Tested dev-only in headless Chrome, with 1s intervals sped up 100× by a test script and the API answered locally: a full run, hidden mid-run then shown, and pause/resume each completed exactly once; a frozen page stopped ticking and resumed.
- **useOptionalUser:** `useSyncExternalStore` with a `false` server snapshot, so hydration matches as before.
- **AcceptedAcademyModal:** an escaped apostrophe.

## Session E: the /academies directory

### Public data only

- **Public `GET /academies`** (no auth) returns, per academy: `name`, `slug`, `pathName`, `tagline` (only if the owner set one, see below) and `theme.primaryColor`/`theme.secondaryColor` (only if they are `#RGB` or `#RRGGBB`, `server/src/utils/hexColor.ts`). Before Session E it returned `_id`, `plan`, `createdAt` and the owner's id and username.
- **Admin-only `GET /admin/academies`** (`platformAdminAuth`) serves what the dashboard lists (plan, creation date, owner username). `useAdminAcademies` replaces `useAcademies` in StatsOverview and DirectorySection, and accepting an inquiry invalidates its cache key. Measured: 401 without a token; the dashboard requests it and shows the owner.
- **Tagline:** sent when any part is set. (Session E left out the old COOD default; Session F removed that default, so the workaround is gone.)
- Not lean: academies that never saved a theme get the schema's default colours, as on their own pages.

### Page

- A server component (`metadata` title "Academies · Ember"), statically generated and revalidated every 60 seconds since Session F. Shared container, `SectionHeading` as the h1.
- Copy: "Explore academies" / "Every school running on Ember, each with its own paths, colors and AI tutor." The old subline said "its own … ranks", but the rank names are the same everywhere.
- One card per academy (`AcademyCard`), the whole card a link to `/academies/{slug}`: the initial (`academyInitial`) on the academy's primary → secondary gradient, the name (20px semibold), the subject (13px muted), the tagline if set (15px muted), "Visit academy →". No numbers, no uppercase labels. Thin `forge-line-2` border on `forge-panel`, three columns from 1024px, two from 640px, one below.
- Unavailable state (Session F): a calm forge panel, "The academy list isn't available right now. Please check back in a minute."; empty state: "No academies yet."
- Removed: GSAP reveals, the featured single-academy card, the plan badge, "A gamified learning academy, powered by Ember.", EmberGrain and EmberSparks.

### Hover in the academy's colour

- Each card sets `--academy-color` inline from its validated primary colour (`glowColor`). It falls back to `--forge-heat-3` when the colour is missing, invalid or under 3:1 against `--forge-bg` (too dark to show).
- forge.css `.forge-academy-card`: on `:hover` and `:focus-visible` the border and a 28px outer glow (55% of the colour) take it, over 0.2s; none under reduced motion. The keyboard focus ring (`FORGE_FOCUS`) is drawn on top.
- The mark always shows the gradient, so touch screens see the colour too. Its initial is 22px bold (large text, 3:1) in `forge-ink` or `forge-text`, whichever reads better on both ends: COOD 3.43:1, Physics 3.81:1, the fallback gradient 6.19:1.
- Measured: COOD hovers `#7C3AED`, Physics `#DECACA`; both cool back on leave; `<html>` has no inline style before or after; reduced motion 0s; no sideways scroll at 1440, 390 and 360.

## Session F: neutral academy defaults, directory caching

### The Academy model's defaults (audit)

| Field | Default | COOD-specific? | Now |
|---|---|---|---|
| `tagline` | "It's All" / "Cood" / "Man!" | yes (COOD's pun) | empty; the landing page shows "Welcome to" / {academy name} |
| `pathName` (subject) | "coding" | yes (COOD's subject) | empty, not required; neutral fallbacks below |
| `theme.primaryColor` / `secondaryColor` | `#7C3AED` / `#E14011` | yes (COOD's violet → orange) | unchanged, decision pending |
| `theme` background, surface, text, muted, border | `#0D0D0D`, `#1A1A1A`, `#F5F5F5`, `#737373`, `#2E2E2E` | no (neutral darks) | unchanged |
| `heroSubtitle` | "Learn at your own pace, earn XP, and grow with every lesson." | no (true for any academy) | unchanged |
| `aiTutorName`, tone, formality, humour | "Tutor", encouraging, friendly, occasional | no | unchanged |
| `plan` | "free" | no | unchanged |

### Fallbacks

- **Landing hero** (`components/academy/Hero.tsx`): with no tagline, the three-line title is "Welcome to" / {name} (the name in the gradient line); empty parts aren't rendered. Measured on Tech Pixou: before "It's All / Cood / Man!", after "Welcome to / Tech Pixou"; COOD keeps "It's All / COOD / Man!".
- **Subject:** the tutor prompt says "{academy} is a gamified learning platform" without "for …", and "which part of what {academy} teaches" instead of the subject. The directory card hides an empty subject. The settings page doesn't send an empty subject (it would fail the 2-character minimum), so it stays unset.
- `createAcademySchema` (unused) no longer defaults the subject to "coding".

### `npm run reset:cood-defaults -- --dry-run` (`server/src/scripts/resetCoodDefaults.ts`)

On academies other than COOD (slug "cood"), using stored values only:
- unsets `tagline` when all three parts still equal the old default (a partly changed tagline is kept);
- unsets `pathName` when it is still "coding". An academy that really teaches coding loses it too: check the dry run, and the owner can set it again;
- counts academies whose stored colours are the old defaults, without changing them.

Per-academy lines and per-field totals; idempotent. Tested on a throwaway local MongoDB (COOD seeded by the repo script, with the old values stored, plus four academies): dry run "tagline on 1, pathName on 2", applied the same, a second run 0 and 0; COOD, a partly changed tagline and a custom academy untouched. Observed on the live API: the four academies without their own tagline never stored it (they show the fallback already); their subject "coding" is stored, so the script will reset it.

### /academies caching

- `export const revalidate = 60` and `fetch(…, { next: { revalidate } })`: built statically, served from the cache, regenerated in the background at most once a minute.
- If the API can't be reached: during `next build` the page is built with the calm note (and regenerated within a minute); at runtime the fetch error is thrown, so ISR keeps the last good page and retries; with nothing cached, `error.tsx` shows the same note. Next's fetch data cache (`.next/cache/fetch-cache`) also survives rebuilds, so a build with the API down still has the last good data if there was any.
- Measured with a production server (`next start`) and a mock API that logged its requests: 5 visits = 5 `x-nextjs-cache: HIT`, `Cache-Control: s-maxage=60`, 0 API requests; after 60s one `STALE` visit and exactly 1 API request, then `HIT`; with the API stopped, the last good page (6 academies) kept being served; with the API stopped and no cache, the build succeeded and the page showed the calm note.
- A first version that returned the note on any failure was replaced: a failed regeneration then overwrote the good cached page with the note (measured).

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
3. EmberGrain removed from `/` (Session A), /pricing (Session D) and /academies (Session E); it and EmberSparks are deleted.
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
35. (C) "Built for real academies" became "One academy, three roles" around the three-tongue flame (left tongue owner, middle instructor, right student). It has the copy in "Three roles, the request and the footer", the step-label role style, and thin rules instead of cards.
36. (C) The owner's role carries a small branding demo with four swatches (Amber, Violet, Teal, Crimson), scoped to its own variables.
37. (C) The "Running on Ember" COOD strip is removed. COOD stays in the hero card, the footer and /academies.
38. (C) The request section is two columns from 1024px under the centred heading: "What happens next" left, the form right; stacked on phones. Step 2 doesn't promise acceptance.
39. (C) The footer takes the forge tokens, with its rules inside the shared container.
40. (C) Entrance animations below the scene are limited to the flame's one-off sequence (CSS plus an IntersectionObserver); no ScrollTriggers below the pin.
41. (D) Academy pages show the academy's own initial and name; no Ember anywhere students look.
42. (D) The tutor goes by the owner's chosen name in the UI and messages too (COOD: Jimmy; unconfigured: Tutor).
43. (D) The instructor invite is sent as "{Academy name}" <ember@pixou.tech>; the owner welcome stays "Ember".
44. (D) APP_URL is required unless NODE_ENV is exactly "development", and is logged at startup.
45. (D) /pricing is one plan, "Early access: free", as the page's h1.
46. (D) EmberGrain and EmberSparks are off /pricing (EmberSparks stays on /academies).
47. (D) needsReview, reviewAt and getReviewInterval are removed; cleanupLegacyFields.ts removes them from old documents.
48. (E) The public GET /academies serves only name, slug, subject, the owner's own tagline and valid hex colours; owner usernames are admin-only.
49. (E) Directory cards glow in their academy's primary colour on hover and focus, with a heat fallback for missing or too-dark colours.
50. (E) The directory subline reads "…each with its own paths, colors and AI tutor." (kept in F)
51. (F) No COOD defaults for the tagline or the subject; the hero falls back to "Welcome to {name}".
52. (F) Theme colour defaults stay COOD's violet → orange until decided.
53. (F) /academies is ISR with a 60-second revalidation, keeps the last good page when the API fails, and shows a calm note when nothing is cached.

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
- **Border colours on Ember pages:** the global `* { border-color }` rule still overrides `border-*` colour classes that aren't `border-forge-*`. The landing, the form, the footer, /pricing, the admin login and /academies' error box are fixed; new code should use `border-forge-*` or an inline colour.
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
- /academies and the admin pages still use the legacy `emberTheme.ts` colours.
- `ember-mark-three-tongues.svg` is now inlined by `roles/ThreeTongues.tsx`; the file stays as the source.
- **Session C, not verified:** real devices, Safari and Firefox (`:has()` needs Firefox 121 or Safari 15.4; older browsers lose only the hover link); a screen reader's reading of the demo; an actual form submission, by request (no database writes).
- **To do on Atlas (by you):** run `reassign:seeded-content` with `INSTRUCTOR_EMAIL` (dry run first), and `cleanup:legacy-fields` (dry run first). Set `APP_URL` wherever `NODE_ENV` isn't "development", or the server won't start.
- **Session D, not verified:** emails actually delivered by Resend (only rendered); the rate-limit message with a real 429; a real sign-in (the sidebar screenshots used a fake student for the browser's own API calls; the academies and themes were real); a frozen tab's completion after it is shown again (headless keeps a once-frozen page hidden); Safari and Firefox.
- **To do on Atlas (by you):** `npm run reset:cood-defaults -- --dry-run`, then without the flag.
- ~~Theme colour defaults are still COOD's~~ Session G: neutral `#2563EB` → `#0F766E` for new academies. Existing academies keep their stored colours, including old copies of COOD's pair (`reset:cood-defaults` counts them).
- ~~COOD's location on every academy~~ Session G: the location, background, icons and terminal card come from each academy's settings.
- **Session G open items:**
  - Logged-out visitors see "Failed to load paths." on every academy landing, because `GET /paths` requires a login. It needs a public, academy-scoped paths endpoint, which is your decision.
  - The hero on phones: the 8xl title overflows at 390px, the navbar crowds, and the progress card covers the location line.
  - Hero text below AA, unchanged by this session: "scroll to begin" and "starts" are `#525252` (2.1–2.5:1); the gradient title over the primary-coloured orb is about 1.5:1 at the orb's peak (COOD 1.47:1). Switching the two greys to the muted colour would give 5.63:1 on the default theme, a little lighter on COOD.
  - The gradient title's descenders (y, g) are clipped by `leading-none` ("Academy", "Only"). COOD's title has none.
  - GSAP warns "target null" (`pathsRef` is never attached to an element) and ".path-card not found" before the paths load.
  - Instructors' new-path default accent is still `#7C3AED` (`PathForm`), and the settings' subject placeholder is "coding". Both are examples, left alone.
- **Session F, not verified:** the real Atlas data (the script ran only on a throwaway copy); `error.tsx` rendering at runtime (with ISR the cached page or the built note always answered); a long academy name in the 8xl hero fallback on phones.
- **Session E, not verified:** Safari and Firefox; the admin dashboard against the real `/admin/academies` with a real admin login (checked with a faked admin session); the directory's error state with the API down.
- `/academies` fetches from the Next server (`NEXT_PUBLIC_API_URL`), at build time and on regeneration, as the academy pages do.
- The scrollbar colours apply to Chromium and Safari (`::-webkit-scrollbar`); Firefox draws its own, as before.

## Session G plan

Branch `feature/academy-landing`. Each academy builds its own landing look; COOD keeps its look through its own saved data. No `slug === "cood"` in app code (only the data script finds COOD by slug).

**Data (server, `Academy`)**, all optional, validated by zod on `PUT /academies/settings`:
- `location`: `{ place (≤60), latitude (-90…90) | null, longitude (-180…180) | null }`; both coordinates or neither.
- `heroBackground`: `{ kind: "default" | "preset" | "image", presetId, image: { url, publicId } }`. Only ready preset ids are accepted (`server/src/utils/landingOptions.ts`). The image is set only by the upload route, never by the settings body.
- `heroIcons`: `{ setId | null, names[] (≤8) }`, names from the allowlist, set ids from the known sets.
- Neutral theme defaults (primary, secondary, muted), with measured contrast. Stored colours are untouched.

**Upload**: `POST /academies/settings/hero-background` (owner, multer memory, field `image`, JPG/PNG/WebP, 3 MB) → Cloudinary `ember/academy-backgrounds/{academyId}-{time}`, limited to 2560px; the old image is destroyed after the new one is saved. `DELETE /academies/settings/hero-background` removes it (and returns to the default if it was showing). Delivery: `f_auto,q_auto,c_limit,w_…` with a srcset. Tested only against a local mock of the Cloudinary API (`upload_prefix`), never the real service.

**Client**:
- `components/academy/backgrounds/`: registry of 10 slots (`code` ready; `preset-2`…`preset-10` placeholders, `ready: false`), each with id, name, thumbnail, component; README with the contract; `NeutralBackground` (default glow from the theme), `ImageBackground` (+ scrim), `HeroBackground` (picks one; anything unknown falls back to the default).
- "Code" preset = HeroAtmosphere's code fragments, as a server-rendered component with CSS drift (reduced motion: still). The location line leaves it. The `0x7C3AED` fragment shows the academy's own primary colour.
- `components/academy/icons/`: the lucide allowlist (~150), the sets, `HeroIcons` (8 fixed slots, aria-hidden, CSS drift, still under reduced motion), rendered on the server so the landing doesn't ship the allowlist.
- Hero: location line from the setting (`formatLocation`), background and icons passed in from the server page, orb colour from the theme.
- Settings page: Location, Background (grid, upload, remove, default) and Icons (set, searchable picker, selection with remove buttons); the live preview gains a scaled miniature of the hero.

**Migration**: `server/src/scripts/migrateCoodLanding.ts`, `npm run migrate:cood-landing -- --dry-run`: COOD's location, the Code preset, COOD's six hero icons (as lucide names), and (sweep) its path card labels, icons and tags where they are empty. Idempotent. Run only on a throwaway local MongoDB.

**Sweep** of `components/academy/**` and the landing page; changes logged under decisions.

**Verify**: typecheck client and server, lint the changed folders, `next build`, bundle before/after, screenshots (COOD before/after migration, defaults, place only, coordinates, Code preset, custom image incl. a very bright one with measured contrast), keyboard and reduced motion.

## Session G decisions to review

Each one is the option that seemed safest and easiest to change later. Numbers are measured unless marked otherwise.

1. **Default theme colours: blue `#2563EB` → teal `#0F766E`, muted `#8A8A8A`.** Background, surface, text and border keep their neutral defaults. White text on primary is 5.17:1 and on secondary 5.47:1, so buttons pass AA. On the background, primary is 3.76:1 and secondary 3.55:1, which passes 3:1 for large text, icons and focus rings. On the surface, primary is 3.37:1. COOD's pair scores 5.70 / 4.25 / 3.41 / 4.57. Muted changed too: the old `#737373` is 4.10:1 on the background, which fails AA for small text. `#8A8A8A` is 5.63:1 on the background and 5.04:1 on the surface. To change: `server/src/models/Academy.ts` and `DEFAULT_THEME` in `client/src/lib/academyLanding.ts`.
2. **Existing academies keep their stored colours, old defaults included.** Mongoose writes defaults when a document is created, so every existing academy has stored colours. Academies created with the old defaults keep COOD's violet and orange. `reset:cood-defaults` counts them and changes nothing. Recolouring them would be a separate script, run by you.
3. **Data shape:** three optional top-level fields on `Academy`: `location`, `heroBackground` and `heroIcons`. Each one is replaced whole on save. The settings PUT sends all three.
4. **The uploaded image stays stored while another background is chosen,** until the owner removes it or uploads a new one. That way they can switch back without uploading again. Uploading and removing save immediately (the copy says so). Choosing among default, preset and image is saved with the rest of the form.
5. **Every upload gets its own public id** (`ember/academy-backgrounds/{academyId}-{time}`). The old image is destroyed only after the new one is saved. A failed destroy is logged and doesn't fail the request, so it leaves at worst an orphaned file. The stored original is capped at 2560px. Pages request `f_auto,q_auto,c_limit,w_960|1600|2560` with `sizes="100vw"`.
6. **Uploads are checked by their first bytes (JPEG, PNG or WebP magic numbers)** as well as the browser's MIME type.
7. **Background and icons are rendered on the server.** `page.tsx` renders `HeroBackground` and `HeroIcons` and passes them to the client `Hero` as props. The preset registry and the 159-icon allowlist never reach the browser on the landing page; it gets only the chosen icons' SVG. The settings page does import both, which the picker needs.
8. **The Code preset uses a CSS drift instead of GSAP.** Durations, delays and distances are the same, and the easing is the `easeInOutSine` curve. CSS lets it render on the server and makes it stop under reduced motion. The hero icons use the same `drift.module.css`.
9. **Layer order:** the background sits under the orb, so the orb still blooms over an uploaded image. The icons sit where the atmosphere used to be. Both fade out with the text when the hero pins.
10. **COOD's six custom glyphs became the closest lucide icons:** wand → `wand-sparkles`, bolt → `zap`, wing → `feather`, "fist" → `hand-fist`, eye → `eye`, rocket → `rocket`. They are drawn with lucide's paths, so details differ: the old "fist" was really a starburst, and `hand-fist` is a literal fist. Size (35px), stroke (1.6), opacity (0.3), positions and drift are unchanged. To keep the exact old drawings instead, add them to the allowlist as custom entries.
11. **Eight icon places:** the first six are the old glyph positions and the other two are new (top right at 86%, top at 12% / 38%). Colours run primary, secondary, primary, secondary, dim, dim, primary, secondary.
12. **The "dim" grey is derived from the theme:** muted text mixed 70% toward the background. On COOD that gives `#545454`; the hard-coded value was `#525252`. It's used by the icons and the Code fragments.
13. **The orb's inner colour changed from `#4C1D95` (COOD's dark violet) to `color-mix(primary 60%, black)`.** On COOD that's about `#4A238E`.
14. **The location line uses the theme's muted colour instead of `#525252`.** `#525252` was 2.49:1. The new default muted is 5.63:1; COOD's `#737373` is 4.10:1, a little lighter than before.
15. **The hero title's plain lines use the theme text colour instead of white.** On COOD that's `#F5F5F5` instead of `#FFFFFF`. This keeps a light theme readable and is what the scrim is measured against.
16. **The terminal-style progress card belongs to the Code preset.** The registry entry has `statsCard: "terminal"`. Every other background shows the same card without window dots or `student@slug`, in the body font. In both styles the last row says "Path" instead of "House", COOD's Hogwarts word.
17. **Reduced motion:** the hero's entrance timeline jumps straight to its end state, and the drift stops. The scroll-linked pin is unchanged.
18. **Placeholders are `preset-2` … `preset-10`, named "Preset N".** They draw the neutral default. The server accepts only ids in `READY_BACKGROUND_PRESET_IDS` (`["code"]`), and the client draws a stored unready id as the default.
19. **The icon allowlist has 159 lucide names in seven groups,** and each of the six sets has eight icons. The list exists twice, on the server (`landingOptions.ts`) and on the client (`icons/`), because there is no shared package. The two were checked identical in this session.
20. **Path cards:** a new optional `label` and `icon` on `Path` (validated against the allowlist), and `tags`, which already existed, replace `PATH_FLAVOR`. That map was keyed to COOD's six slugs, so any academy's "frontend" path got "Naruto universe". The fake locks on four enrollable paths, whose links went to `#`, were removed rather than stored, since they weren't true. Instructors set the label and icon in the path form. Client components load a single icon at a time (`LazyHeroIcon`).
21. **Neutral copy:** "Choose your universe" became "Choose your path", and "Each path is a different world. Same destination: developer." became "Pick a path to start. You can switch paths any time." (switching is real, in select mode). The student paths page now says "Pick a path to start your journey." The settings tagline placeholders are "Welcome to" and "(optional)" instead of "It's All" and "Man!". I made these neutral rather than data-driven; per-academy headings would be two more settings.
22. **The migration fills only empty values and never overwrites the owner's choices.** Caveat: if COOD's owner later clears the icons or picks the default background, running it again would fill them back in, so run it once, right after deploying. It also writes COOD's violet, orange and `#737373` wherever COOD never stored them, so the new defaults can't recolour COOD.
23. **Location:** both coordinates or neither (server and form). The line is "LOC: …" only when coordinates are set. Without them it shows the bare place, as specified.
24. **Scrim** (`heroScrim()`): the background colour at 72% over the whole image, a near-solid 92% ellipse behind the headline (55% × 60%, solid to 70%), and 80% fading over the top 140px under the navbar. Measured on a white image: see the report.
25. **Academy pages paint in their own colours from the first frame.** The academy layout renders the `--color-*` variables on a `display: contents` wrapper, on the server. Before, every academy flashed `globals.css`'s fallback until `AcademyProvider` ran, and that fallback was COOD's violet and orange; it is now the neutral default. `AcademyProvider` still writes to `<html>`, as before, for the body and anything portalled.
26. **Path card icons load one at a time.** The 159-entry loader map is a separate chunk, so visitors (who see no path cards) never download it.
27. **The settings page's old preview card uses the landing's own fallback** ("Welcome to {name}") instead of the "Opening words / Highlighted word / Closing words" placeholders, so it agrees with the new hero miniature beside it.
28. **Placeholder thumbnails are plain hatching, labelled "Coming soon".** Their cards are disabled radios.
29. **The hero's phone layout is unchanged.** The 8xl title overflows at 390px, and the progress card covers the location line. Both predate this session (see open items).

## Session G report

### Built

- **Server.** `Academy.location`, `heroBackground` and `heroIcons`, with zod validation (`server/src/utils/landingOptions.ts` holds the allowed ids and names). Owner-only `POST` / `DELETE /academies/settings/hero-background` (multer in memory, JPG/PNG/WebP checked by MIME type and by magic bytes, 3 MB, Cloudinary with a unique public id, old image destroyed after the new one is saved). Neutral theme defaults. Optional `Path.label` and `Path.icon`.
- **Client, landing.** `components/academy/backgrounds/`: `registry.ts` (10 slots: `code` ready, `preset-2`…`preset-10` placeholders), `CodeBackground`, `NeutralBackground`, `ImageBackground` + `heroScrim()`, `PlaceholderBackground`, `HeroBackground` and `README.md`. `components/academy/icons/`: `iconAllowlist.ts` (159 names in 7 groups), `iconSets.ts` (6 sets of 8), `iconComponents.ts`, `HeroIcons.tsx` (server-rendered, 8 slots), `LazyHeroIcon.tsx` + `iconLoaders.ts`. `drift.module.css`. `lib/academyLanding.ts` (`formatLocation`, `safeTheme`, `cloudinaryImageUrl`, `DEFAULT_THEME`). `lib/getAcademy.ts` (shared, `cache()`d). `Hero.tsx` takes `background`, `icons` and `statsCard` from the server page. Removed: `HeroAtmosphere.tsx`, `UniverseIcons.tsx`.
- **Client, settings.** `components/academy/settings/`: `LocationFields`, `BackgroundPicker`, `IconPicker`, `HeroPreview` (the real hero composition at 1280 × 800, scaled) and `landingForm.ts`. Path form: card label and icon.
- **Migration.** `server/src/scripts/migrateCoodLanding.ts`, `npm run migrate:cood-landing -- --dry-run`.
- **Sweep** (decisions 13–16, 20, 21, 25): the orb's dark violet, the hard-coded location line, `0x7C3AED`, the terminal card and "HOUSE", the path flavour map keyed to COOD's slugs (labels, tags, glyphs, fake locks), "Choose your universe / … developer.", "Pick a universe", the COOD placeholders and initial theme in settings, and the COOD colours in the global fallback. Nothing in app code tests a slug; only the migration script finds COOD by slug. Checked: `Navbar`, `FloorMap`, `AcademyFloorMapSection` and the landing page have nothing else COOD-specific.

### Verified (this machine, headless Chrome 156, throwaway local MongoDB 7.0.24, Cloudinary mocked)

- **Typecheck:** server `tsc` and client `tsc` pass. **Lint:** `eslint` reports no problems on `components/academy`, `components/instructor`, `components/app/SocialIcons.tsx`, `app/academies/[academySlug]`, `lib` and `types`. The server has no linter configured. **`next build`:** passes.
- **API** (local, 31 cases), with the expected result in every case:
  - Valid settings save: place only, coordinates, the Code preset, the default, 8 icons, no icons.
  - Refused with the field's message: latitude 91, longitude −181, only one coordinate, a coordinate sent as a string, a 61-character place, `preset-2`, an unknown preset, a preset without an id, an unknown kind, "image" before any upload, 9 icons, an unknown icon, a duplicate icon, an unknown set. An image URL sent in the body is ignored.
  - Uploads: a text file named `.png` is refused by its bytes, a 4.2 MB PNG gets "3MB or smaller", a wrong MIME type and a wrong field name are refused. A good upload shows the image. Switching to a preset keeps the stored image, and switching back works. Replacing destroys the old public id (mock log). Removing destroys it and returns to the default. No token gets 401.
  - Path `label` (40 characters max) and `icon` (allowlist or empty), checked against the schema.
- **Migration** (local copy shaped like pre-Session-G COOD: old stored colours, no landing fields, no card fields). The dry run lists 3 academy settings (4 fields) and 18 path fields and writes nothing. Applied, the same. A second run sets 0. With COOD's muted colour unset, it writes `#737373` once and then nothing. A remote URI is refused by the test harness's guard (exit 99).
- **Screenshots** (1440 × 900 unless noted; in the session scratchpad, `shots/`):
  - COOD before the session: `01-cood-before.png`, `01c-…1280x720.png`.
  - COOD on the new code before the migration (neutral glow, no location, plain card): `04-…`.
  - COOD after the migration: `05-…`, `05c-…`, `05r-…` (reduced motion). Pixel diff against before: 2.03% of pixels differ by more than 8/255 and 0.16% by more than 40/255 (2.78% / 0.16% at 1280 × 720). Every difference is expected: drift phase, the lucide glyph drawings, `#F5F5F5` instead of white, the muted location line, "PATH" (`diff-cood-1440.png`).
  - COOD path cards before and after: `02-…`, `06-…`. Same labels, tags and watermarks, now from the paths' own data; no locks; the new heading.
  - New academy with defaults: `07-…`, `07r-…`. Place only (`Lyon, FR`): `08-…`. Coordinates with S/W (`LOC: 33.0472° S, 71.6127° W · Valparaíso, CL`): `09-…`. Code preset on a new academy (blue/teal, `const codePreset`, `0x2563EB`, its own icons, terminal card): `10-…`. Custom image: `11-…`. Pure-white image: `12-…`, `12c-…1280x720`. Junk stored values (unready preset, unknown or duplicate icons, latitude 123): `13-…` renders the default, the two valid icons and the place only. Phone: `14-custom-image-390.png`.
  - Settings page: `20a/b/c-…`. Keyboard steps: `21`–`27`. End-to-end owner flow: `30`–`34`.
- **Text contrast on the pure-white image** (pixels behind each text box, sampled with the text hidden; default theme):
  - Location line: 5.34:1 (5.43–5.47:1 on the plain default).
  - Title's plain line: 7.24:1 at the orb's peak (9.07–14.97:1 elsewhere).
  - Behind the centred text the composite stays rgb(16–19) against the background's 13.
  - The gradient title over the hero's own primary-coloured orb measures 1.48:1 over the image and 1.49:1 on the plain background (COOD: 1.47:1). That's the existing orb design, not the image (open item).
  - "scroll to begin" is `#525252`: 2.1–2.4:1 everywhere, as before (open item).
- **Reduced motion:** COOD went from 25 moving elements (the old GSAP drift ignored the setting) to 0. The hero entrance shows its final state at once. The one remaining animation is the existing `animate-pulse` on the scroll hint.
- **Keyboard:** background radios move with the arrow keys and skip the disabled placeholders, with a 2px outline on the card. Set buttons and icon toggles use Enter, with `aria-pressed`. Removing a chip moves focus to the next chip, then the search field when the list is empty (it fell to `<body>` before this fix). A bad latitude gets `aria-invalid` and a linked message. Upload works through the button and file picker. Save succeeds. The landing then shows `LOC: 38.7223° N, 9.1393° W · Lisbon, PT` over `…/f_auto,q_auto,c_limit,w_1600/…`.
- **JS over the wire** (gzip/brotli as served, `next start`):

  | Page | Before | After |
  |---|---|---|
  | COOD landing, logged out | 220.6 KB | 220.3 KB |
  | COOD landing, logged in (6 path icons) | n/a | 230.6 KB |
  | Settings | 181.3 KB | 202.1 KB |

  Logged in adds 7 small chunks: the loader map and 6 icons. Settings carries the 159-icon allowlist, the pickers and the preview. The landing never ships the registry or the allowlist: the background and icons render on the server.

### Not verified

- Real Cloudinary: upload, destroy and `f_auto` delivery were tested only against a local mock of its API.
- Atlas data; real devices; Safari and Firefox. `color-mix()` needs Safari 16.2+ and Firefox 113+.
- A screen reader's reading of the pickers.
- Frame rate on a real GPU. Headless Chrome here starts the hero at 0–3 frames per second for several seconds, the same on the baseline build (measured), probably the hero's large `blur()` filters in software rendering.
- The instructor path form's new fields in a browser (typecheck and lint only; their API validation is tested).

### Incident

At the start of verification, your `npm run dev` API (`tsx watch`, `server/.env`, so Atlas) was already listening on 3030, which I hadn't checked. My test API couldn't bind, so my first captures read from yours: GET `/academies/cood`, a 404 for `/academies/fresh`, and `/paths` and `/users/me` refused with 401 or blocked by CORS. **Nothing was written**; those captures were deleted. I then stopped that server's child process, taking it for mine. `tsx watch` has since restarted it, and its health route answered 200 at the end. Everything after that used port 3031 against the local DB only.

### What you need to do

1. **Atlas:** `cd server; npm run migrate:cood-landing -- --dry-run`, check the lines, then run it without the flag. Run it once, right after deploying (decision 22). Until then COOD shows the neutral glow, no location line and the plain card.
2. Review the decisions above, especially 1 (palette), 10 (lucide stand-ins for COOD's glyphs), 16 ("Path" instead of "House"), 20–21 (path cards and neutral copy) and 25.
3. Design presets 2–10 (`components/academy/backgrounds/README.md`), and add each ready id on the server.
4. Optionally, the Session G entries under "Open items and placeholders".

## Session H: public paths, path cards, phones, contrast

- **`GET /academies/:slug/paths`** (public): `name, slug, description, accentColor, goldColor, lightColor, tags, label, icon, floorCount, lessonCount`, nothing else. The landing uses it when nobody is logged in; logged-in data is unchanged. Logged-out cards lead to sign-up, logged-in cards to choosing a path (the old `/paths/:slug` link 404'd). The landing no longer requests `/paths` (401) for visitors.
- **Path cards:** the academy's surface, a 3px top edge, badge and progress bar in the path's colour. `pathAccent()` falls back to the primary, then the secondary, then the text colour when the path's colour is under 3:1 on the surface. Badge text is black or white (`readableOn`), "Explore path" and small text are pulled to 4.5:1 (`ensureContrast`, `readableMuted`). The whole card is one link (stretched `::after`). The instructor's "Edit path" is a separate link.
- **Phones (< 640px):** one row with native horizontal scroll and `snap-x snap-mandatory`, cards at 85% width; a grid from 640px. Focusing a card scrolls the whole card into view (`scrollIntoView` on focus, since focus alone only scrolls a fully hidden link). The badge truncates; "0 of N floors" and "Explore path" don't wrap.
- **Hero:** the title is `clamp(2.5rem, 11vw, 6rem)` and may break inside long words. On phones the progress card is a second grid row below the text. Small grey text is checked against the background and the orb's tint. The gradient title's stops are held at 3.5:1 on the background, with a halo of three `drop-shadow`s in the background colour. The orb is mixed into the background (70% / 45%).
- **Navbar:** "Dashboard" and "Join" below 640px, a truncating name, theme text colour, a 2px focus outline, and CTA text black or white by contrast.
- **Measured** (local, headless Chrome):
  - "scroll to begin": COOD 6.21, neutral default 5.25, Physics-like pale pink 6.59, light theme 5.49.
  - Title edges over the orb, 5th percentile: COOD 3.37, default 3.24, Physics 7.33, light 3.51. The minimums (1.8–2.7) are anti-aliased edge pixels.
  - Badges: 4.94–19.77.
  - Nothing overflows at 360/390/430.
- **Not verified:** real touch swiping (headless touch gestures scroll nothing here, not even the page; wheel scrolling always settled on a card edge); real devices and Safari; Turbopack production build of the final commit (see the Session H report in chat).
