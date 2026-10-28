# Ember forge redesign: plan and decisions

Session A (done on branch `redesign/forge`): logo, favicon, navbar, hero layout with a static anvil, clean-up.
Session B (next): the React Three Fiber anvil inside `ForgeStage`.

HANDOFF.md stays the source of truth for visuals and copy. This file records how it was wired into the repo, what was decided, and what Session B must respect.

## Routes and file layout

Ember-side pages live in the `(ember)` route group. URLs did not change.

```
client/src/app/
  (ember)/layout.tsx          server: next/font (3 families), forge.css, Ember metadata + icons, .ember-forge wrapper
  (ember)/forge.css           forge token values, keyframes, reduced-motion rules
  (ember)/page.tsx            /  : EmberNav(stream) → ForgeHero → TempLanding → EmberFooter
  (ember)/pricing/page.tsx    /pricing
  (ember)/academies/page.tsx  /academies (directory only)
  (ember)/admin/layout.tsx    title "Admin" for /admin and /admin/login
  (ember)/admin/page.tsx, (ember)/admin/login/page.tsx
  academies/[academySlug]/**  academy surface, OUTSIDE the group (only layout.tsx touched: generateMetadata)
  globals.css                 unchanged except one additive @theme inline block

client/src/components/ember/
  EmberLogo.tsx         flame mark, variant "heat" | "mono", per-instance gradient id (useId)
  ForgeButton.tsx       chamfered primary / bordered secondary, focus ring survives the clip
  EmberNav.tsx          server; prop `stream` (landing only)
  EmberNavMenu.tsx      client disclosure below xl
  EmberFooter.tsx       shared by /, /pricing, /academies
  emberTheme.ts         legacy TS colour constants (admin, pricing, directory still use them) + NAV_LINKS, EARLY_ACCESS_*, FORGE_FOCUS
  TempLanding.tsx       client: the old sections below the hero (GSAP ScrollTrigger)
  InquiryForm.tsx, EmberGrain.tsx, EmberSparks.tsx
  hero/ForgeHero.tsx    server: label, h1, copy, CTAs, forge layer, showcase, stages
  hero/LightCone.tsx    server: cone, horizon glow, horizon line
  hero/AcademyShowcase.tsx  server: COOD tower, rank card, fictional side cards
  hero/ForgeStages.tsx  server: Raw/Heat/Shape/Temper strip, id="how"
  forge/ForgeStage.tsx  client: the anvil slot (contract below)
  forge/AnvilStatic.tsx server: flat SVG anvil + CSS hot-bar glow + CSS sparks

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
| `--forge-ink` | `forge-ink` | `#1A0E05` (text on the hottest fill) |
| `--forge-heat-0` … `-4` | `forge-heat-0` … `forge-heat-4` | `#4A3A2E`, `#8E2A12`, `#E8641E`, `#FF8A3D`, `#FFD08A` |

Rule: `forge-heat-4` as a fill is used only by the primary CTA (`ForgeButton variant="primary"`), once per view.

One-off mockup colours (side-card greys, rank-card browns, the side academies' brand colours) stay as arbitrary values in the component that uses them, as in hero-reference.html.

Keyframes and classes in forge.css: `forge-stream`, `forge-drop`, `forge-flicker`, `forge-spark`, `forge-intro` (opacity + rise, delay via `--forge-intro-delay`), `forge-intro-move` (rise only, used on the h1), `forge-ignite` (text-shadow flare on "academy."). Under `prefers-reduced-motion: reduce` all animations stop and drops/sparks are hidden.

## Fonts

Loaded with `next/font/google` in `app/(ember)/layout.tsx` only, so academy pages never request them (verified: 0 font files and 0 forge rules on `/academies/cood`).

| Role | Family | Variable | Utility |
|---|---|---|---|
| Display / wordmark | Big Shoulders (variable, `opsz` axis) | `--forge-font-display` | `font-forge-display` |
| Body / UI | IBM Plex Sans 400/500/600 | `--forge-font-body` | `font-forge-body` |
| Technical labels | IBM Plex Mono 400/500 | `--forge-font-mono` | `font-forge-mono` |

"Big Shoulders Display" no longer exists on Google Fonts; it was merged into "Big Shoulders" with an optical-size axis. forge.css pins `font-variation-settings: "opsz" 72` on `.font-forge-display` to get the Display cut. next/font has no metrics for this family, so it cannot size-match a fallback. The layout declares the reference's condensed fallback (`Arial Narrow`, then `sans-serif-condensed`, then `sans-serif`) with `adjustFontFallback: false`, so the h1 keeps its line breaks before the font swaps in.

The layout wrapper only sets the variables. Pages opt in with `font-forge-body` (the landing does; pricing, directory and admin keep their previous fonts, apart from the shared nav, which sets `font-forge-body` itself, and the footer wordmark).

## Favicon and metadata

- `(ember)/layout.tsx`: title template `%s · Ember`, default "Ember: the forge for learning academies", description, `icon: /ember/icon.svg` (gradient mark, square viewBox), `apple: /ember/apple-icon.png` (180px, opaque `#0B0806`).
- `(ember)/admin/layout.tsx`: title "Admin" → "Admin · Ember" on /admin and /admin/login.
- Root `app/favicon.ico` (stock Next icon) deleted, so nothing global leaks into academy pages.
- `academies/[academySlug]/layout.tsx`: `generateMetadata` returns `{ title: academy.name }`, no icon. `getAcademy` is wrapped in React `cache()`, so the layout and `generateMetadata` share one fetch per request.

## ForgeStage slot contract (for Session B)

```tsx
// client/src/components/ember/forge/ForgeStage.tsx  ("use client")
export const FORGE_STAGE_ASPECT = "760 / 360";
type ForgeStageProps = { fallback: React.ReactNode };   // the only prop, required
// client/src/components/ember/forge/AnvilStatic.tsx   (server component, no props)
// used in client/src/components/ember/hero/ForgeHero.tsx:
//   <ForgeStage fallback={<AnvilStatic />} />
```

- **Placement:** absolutely positioned in the hero's zero-height "forge layer" (`ForgeHero`, `mt-[230px] h-0`). The layer's top edge is the glowing horizon line; the stage's bottom edge sits on it. The stage never affects layout, so there is no layout shift when the scene mounts.
- **Box:** `width: min(100%, 760px)`, `aspect-ratio: 760 / 360`, centred on the page axis (the same axis as the nav mark and the fire stream). `100%` is the hero content box: max 1280px, minus 24px side padding below 768px and 48px from 768px up.

  | Viewport | Content width | Stage box | Anvil box (`AnvilStatic`) |
  |---|---|---|---|
  | 1440 | 1184 | 760 × 360 | 380 × 160 |
  | 768 | 672 | 672 × 318 | 336 × 141.5 |
  | 390 | 342 | 342 × 162 | 171 × 72 |

  These are CSS px computed from the layout CSS. A classic desktop scrollbar takes about 15px off the 768 row. The canvas must fill exactly this box (`absolute inset-0`, sized from the box, never from the window), so mounting it cannot shift the page.
- **Fallback:** `AnvilStatic` is server-rendered and passed in as a prop, so it is in the initial HTML. It takes 380 of 760 units (`w-1/2`, aspect 380/160), bottom-centred; the hot-bar glow and sparks are positioned in % of that box. The bar's top edge is at y = 30/160 of the anvil box, x centre 192/380.
- **What AnvilStatic draws (the 3D alignment target):**
  - **The anvil** is an inline `<svg viewBox="0 0 380 160">` with `overflow: visible`, not an image. It holds the iron body (`ANVIL_PATH`, the prototype's silhouette), the rim line at y 46, the base line at y 124, and the hot bar: `<rect x="112" y="30" width="160" height="14" rx="3">`. The bar's gradient runs `#8E2A12 → #FF8A3D → #FFF1D6 → #FF8A3D → #8E2A12`, with a 50% `#FFE2B0` stroke.
  - **The hot-bar glow** is not in the SVG. It is an HTML `div` placed before the SVG, so it sits behind it. It is a 440 × 110 radial ellipse centred at (190, 37) in the 380 × 160 drawing (`left -7.89%`, `top -11.25%`, `width 115.79%`, `height 68.75%` of the anvil box), with `blur(12px)` and the `forge-flicker` animation.
  - **The CSS sparks** are 6 spans on a zero-height row at y 32, from x 70 to 310, each rising `translate(18px, -320px)`.
  - **In stage units** (760 × 360, origin top-left; multiply by stage width / 760):
    - anvil box: x 190–570, y 200–360
    - bar: x 302–462 (centre 382), y 230–244, so the bar's top is 130 units above the horizon (130px at 1440, 115px at 768, 58.5px at 390)
    - glow centre: (380, 237)
  - **Mismatch with the prototype:** its bar is 147 units wide (2.1 world units × 70) and sits about 1 unit higher. Align the 3D bar's projected top edge to the SVG rect, because that rect is what users see before the scene fades in.
- **Stacking and pointer events:**
  - **Order:** the forge layer is `z-0`; hero text, CTAs and the showcase are `z-[2]` above it. The stage is `aria-hidden` and `pointer-events-none`.
  - **The forge layer is its own stacking context** (`relative z-0`). LightCone's cone, horizon glow and horizon line come before ForgeStage in the DOM, so the stage and its canvas paint above the light cone. Everything outside the layer paints above the stage:
    - the headline block (label, h1, paragraph and both CTAs): one full-width `relative z-[2]` box
    - the showcase: `z-[2]`, starting 40px below the horizon
    - the nav: `z-30`
  - **Overlap:** the CTA row ends 230px above the horizon. The stage reaches 360, 318 and 162px above it, so it runs 130px (1440) and 88px (768) up under the CTA row and paragraph. At 390 it stops 68px below the CTAs. In those areas the `z-[2]` block receives the clicks.
  - **Rule: the canvas must never intercept clicks, taps or focus meant for the headline, the CTAs, the showcase or the nav.**
    - Keep the canvas inside the forge layer at its stacking level: no raised z-index, no portal, nothing drawn outside the stage box.
    - Set `pointer-events: auto` on the `<canvas>` only, never on the stage wrapper.
    - Click-to-strike counts only hits on the canvas itself. Never use window or document click handlers.
    - The pointer turn may listen to `pointermove` on `window` with a passive listener, as the prototype does.
    - Don't copy the prototype's `touch-action: none`, which would block page scrolling over the anvil on phones. Never `preventDefault` pointer or touch events.
    - No `tabindex` on the canvas; it stays inside the `aria-hidden` stage.
- **Heat-scale tokens:** the scene reads these instead of hard-coding hex values. They are defined on the `.ember-forge` wrapper from the `(ember)` layout, not on `:root`. Read them once on mount from the stage element, e.g. `getComputedStyle(stageEl).getPropertyValue("--forge-heat-3").trim()` → `new THREE.Color(...)`.

  | Token | Value | Heat step | Already used by AnvilStatic for |
  |---|---|---|---|
  | `--forge-heat-0` | `#4A3A2E` | cold | — |
  | `--forge-heat-1` | `#8E2A12` | deep red | hot-bar ends |
  | `--forge-heat-2` | `#E8641E` | orange | — |
  | `--forge-heat-3` | `#FF8A3D` | bright orange | hot-bar shoulders, rim highlight |
  | `--forge-heat-4` | `#FFD08A` | yellow-white, hottest token | — |
  | `--forge-bg` | `#0B0806` | page ground | clear colour / fog |

  The bar's white-hot centre (`#FFF1D6`) is hotter than any token. It stays a literal, the same in AnvilStatic and the prototype.
- **Fallback rule:**
  1. **Static first.** The server HTML always contains AnvilStatic. ForgeStage decides only after mount, so SSR and hydration always show the static anvil.
  2. **Static only, and never import the 3D chunk,** when any of these holds:
     - `prefers-reduced-motion: reduce`
     - save-data: `navigator.connection?.saveData === true` or `prefers-reduced-data: reduce`. Where neither is supported, treat it as off.
     - no WebGL: probe a throwaway canvas for `webgl2`, then `webgl`
     - the chunk fails to load
  3. **Fade in on the first rendered frame.** The canvas mounts at `opacity: 0` over the visible fallback. Only after its first frame has actually been rendered (not on mount or `onCreated`) does it fade to `opacity: 1` over about 400ms. Then hide the fallback with `visibility: hidden` but keep it mounted so it can come back.
  4. **Lost context.** On `webglcontextlost`, show the fallback immediately and unmount the canvas. Don't retry during that page view.
  5. **Live switch.** If reduced motion turns on while the scene is running, go back to static (`matchMedia` change listener).
- **Session B must:**
  1. Add `three`, `@react-three/fiber` v9 (React is 19.2.8), `@react-three/drei` and `@react-three/postprocessing`, at versions compatible with React 19 and Next 16.3.
  2. Create `forge/ForgeScene.tsx` and load it inside ForgeStage with `dynamic(() => import("./ForgeScene"), { ssr: false })`, layered over the fallback (absolute, inset 0).
  3. Follow the fallback rule above: static first, fade in on the first rendered frame, static only for reduced motion, save-data, no WebGL, a failed load or a lost context.
  4. Cap DPR at 2, keep particle counts modest, and pause rendering when the hero is off-screen (IntersectionObserver).
  5. Re-enable pointer events only on the canvas element, for the pointer turn and click-to-strike; never on the stage wrapper. Follow the pointer rule under "Stacking and pointer events".
  6. Use a transparent canvas or clear colour `#0B0806` (`--forge-bg`) so it blends with the page.
  7. Reuse the prototype's anvil path and scale from `forge-3d-reference.html` (the same path as `ANVIL_PATH` in AnvilStatic).
  8. The CSS fire stream ends about 160px below the logo, above the headline. The 3D falling drops only need to continue it visually above the bar.

## Decisions (approved)

1. Academy layout gets `generateMetadata` (title = academy name, no icon). /admin and /admin/login get the flame icon (via the group) and the "Admin" title.
2. The nav's "How it works" goes to the new forging strip (`id="how"`). The old landing section was renamed to `id="platform"` and kept for now.
3. EmberGrain removed from `/` only; it stays on /pricing and /academies.
4. Copy: step 02 is "We open your academy on Ember". "Spaced repetition review" became "floors that unlock in order", and the "Flexible plans" feature card became "Your own branding". Preview shows 320 XP, +50 XP, NEW RANK · Debugger, label "Focus streak".
5. Pricing: only "Get started" renamed to "Request early access". "Get in touch", "Talk to us" and the plan lines are untouched.
6. Components in `components/ember/`, pages in the `(ember)` route group, moved with `git mv` in their own commit.
7. Contrast fixes: locked floors `#756B61` → `#8A7F74` (4.78:1 on the rendered `#17110D` panel); "02 — HEAT" `#C9553A` → `#D9654A` (5.62:1 on the rendered `#0B0806`).
8. Every CTA says "Request early access" and points to `/#book` (the inquiry form's existing id).

## Deviations from HANDOFF / hero-reference.html

- **Display font:** Big Shoulders with `opsz` pinned to 72 instead of "Big Shoulders Display", which no longer exists as a family.
- **Primary button glow:** the reference's `box-shadow` is clipped away by its own `clip-path`, so it never renders. The chamfer moved to an inner span and the glow is a `drop-shadow` on the link, which follows the cut. The same applies to the COOD panel's upward glow.
- **Intro animation:** the reference has none. A short CSS intro was added (label, copy, CTAs and showcase fade up; the h1 only rises and never starts hidden; "academy." glows in). It is disabled under reduced motion.
- **Navbar breakpoints (HANDOFF is silent):** full links from 1280px. From 768 to 1279px: wordmark, centred mark, the bordered CTA, and a Menu toggle holding the links. Below 768px the CTA also moves into the menu. The menu closes on Escape (focus returns to the toggle), on a click outside, and on link click. The nav is no longer sticky, because the fire stream is attached to it.
- **Anvil scaling:** the anvil scales with the stage on narrow screens instead of staying a fixed 380px.
- **Hero label:** the rules beside "The forge for learning academies" shrink to 32px below 640px and the label wraps.
- **Path label:** reads "FRONTEND DEV · THE TOWER". "Frontend dev" is the real COOD path name; "The tower" is still mockup wording.
- **Contrast:** the two colours listed under decision 7.

## Open items and placeholders

- `TODO(placeholder)` in `hero/AcademyShowcase.tsx`:
  - COOD floor names (the real ones exist only in the database; seeded floors are "Floor 1").
  - The XP, streak and progress numbers.
  - "The tower".
  - The fictional Atlas Languages and Studio North (non-interactive, aria-hidden, no links).
- Overlap: the forging strip (`#how`) and the old "How it works" section (`#platform`) tell the same story. Drop or redesign the old one when the lower sections get the forge treatment.
- The lower sections (features, proof strip, form, footer) still use the legacy `emberTheme.ts` colours and rounded shapes. They are slated for the forge redesign later.
- `ember-mark-three-tongues.svg` stays in this folder for a future "three roles" section.
- Out of scope, reported only:
  - The academy sidebar (`components/app/Sidebar.tsx`) and the academy login/register pages still hard-code an "E" mark and "Ember / Learning space". Students see Ember there.
  - /pricing still lists "Unlimited students" and "Priority AI tutor access".
  - Ember's scrollbar hover colour reads `--color-primary`, so it can show the last academy's colour after client-side navigation.
