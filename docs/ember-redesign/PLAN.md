# Ember forge redesign: plan and decisions

Session A (done on branch `redesign/forge`): logo, favicon, navbar, hero layout with a static anvil, clean-up.
Session A.2 (done): the academies stand on the anvil, and the hero is compact enough to show the forge on first load.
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
  hero/ForgeHero.tsx    server: label, h1, copy, CTAs, the forge block (light cone, stage, showcase, anvil spacer), stages
  hero/LightCone.tsx    server: cone, glow and baseline line, anchored on the anvil's face line
  hero/AcademyShowcase.tsx  server: COOD card (rank row, Jimmy note, 3 floors, hot seam, drip, splash) + fictional side cards
  hero/ForgeStages.tsx  server: Raw/Heat/Shape/Temper strip, id="how"
  forge/forgeGeometry.ts  plain module: every forge size derived from --forge-card-w (shared by server and client)
  forge/ForgeStage.tsx  client: the anvil slot (contract below)
  forge/AnvilStatic.tsx server: flat SVG anvil cropped at its face + CSS face glow + CSS sparks from the seam ends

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

Keyframes and classes in forge.css:
- `forge-stream` (the 56px logo stream), with `forge-drop` falling `--forge-fall`
- `forge-drip-drop`, falling `--forge-drip-length` and staying lit until it lands
- `forge-splash`, bursting toward `--forge-splash-x` / `--forge-splash-y` every 0.6s, in step with the 3 drips
- `forge-flicker`
- `forge-spark`, drifting by `--forge-spark-dx` and rising `--forge-spark-rise`
- `forge-intro` (opacity + rise, delay via `--forge-intro-delay`)
- `forge-intro-move` (rise only, used on the h1)
- `forge-ignite` (text-shadow flare on "academy.")

Under `prefers-reduced-motion: reduce` all animations stop and every drop, drip, splash and spark is hidden.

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
// client/src/components/ember/forge/forgeGeometry.ts  (plain module, shared by server and client)
export const FORGE_STAGE_WIDTH = "calc(var(--forge-card-w) * 2.6)";
export const FORGE_STAGE_ASPECT = "780 / 482";
export const FORGE_BELOW_FACE = "calc(var(--forge-card-w) * 0.50667)";   // anvil height under its face
// client/src/components/ember/forge/ForgeStage.tsx  ("use client")
type ForgeStageProps = { fallback: React.ReactNode };   // the only prop, required (unchanged)
// client/src/components/ember/forge/AnvilStatic.tsx   (server component, no props)
// used in client/src/components/ember/hero/ForgeHero.tsx, inside the forge block:
//   <ForgeStage fallback={<AnvilStatic />} />
```

The `fallback` prop is unchanged. In A.2 `FORGE_STAGE_ASPECT` moved from ForgeStage.tsx to forgeGeometry.ts, because a `"use client"` module cannot hand plain values to the server components that also need them.

- **Forge block** (in ForgeHero): `relative z-[1] mt-10`.
  - **Variables it sets:**
    - `--forge-card-w: min(300px, 100vw - 32px)`, which is 300px at every target width
    - `--forge-drip-length: 36px`
    - `--forge-side-w: 164px`, or 190px from 1024px up
  - **Flow:** only two children are in normal flow, the COOD card and a spacer `FORGE_BELOW_FACE` tall (152px). The card's bottom edge is therefore always the anvil's face line, however tall its content. Everything else is absolutely positioned.
- **Placement:** the stage is `absolute bottom-0` and centred on the page axis. Its bottom edge is the anvil's base, which is also the forge block's bottom. It is sized only from `--forge-card-w` (ForgeStage relies on its parent setting it), never from the viewport, so mounting the scene cannot shift layout.
- **Box, measured** in headless Chrome at device scale 1 with scrollbars hidden: **780 × 482 at every target width.** Below 780px the hero's `overflow: hidden` clips the stage's sides, with no horizontal scroll.

  | Viewport | CTA row bottom | Stage x (page) | Stage y (page) | COOD card y | Anvil base y |
  |---|---|---|---|---|---|
  | 1440 × 900 | 413 | 330–1110 | 395–877 | 453–725 | 877 |
  | 1366 × 768 | 413 | 293–1073 | 395–877 | 453–725 | 877 |
  | 1350 × 754 | 413 | 285–1065 | 395–877 | 453–725 | 877 |
  | 1280 × 720 | 411 | 250–1030 | 393–875 | 451–723 | 875 |
  | 768 × 1024 | 473 | −6–774 | 455–937 | 513–785 | 937 |
  | 390 × 844 | 609 | −195–585 | 591–1073 | 649–921 | 1073 |

- **In stage units** (origin at the stage's top-left; 1 unit = 1px at the 300px card; everything scales by `--forge-card-w / 300`):

  | Element | x | y |
  |---|---|---|
  | Stage | 0–780 | 0–482 |
  | Anvil face line (where the card stands) | 210–570 (360 = 1.2 × card, centre 390 = page axis) | 330 |
  | COOD card | 240–540 | bottom 330; top ≈ 58 (content-driven, 272px measured) |
  | Hot seam (CSS, on the card) | 260–540 (starts after the 20px bottom-left chamfer) | centred on 330, 3px tall |
  | Drip (CSS) and splash | 390 | drip ≈ 22–58, splash at the card top (≈ 58) |
  | AnvilStatic box | 122–628.7 | 330–482 |
  | Side cards (bottoms on the face line) | 8–198 and 582–772 from 1024px; 34–198 and 582–746 from 768px | bottom 330 |

- **What AnvilStatic draws (the 3D alignment target):**
  - **The anvil** is an inline `<svg viewBox="0 46 380 114">`, cropped at the working face so its top edge is the face line, with `overflow: visible`. It is not an image. It draws the iron body (`ANVIL_PATH`, the prototype's silhouette, unchanged), the rim line along the face (y 46) and the base line (y 124). **There is no hot bar any more.**
  - **SVG → stage mapping:** (x, y) → (122 + 1.3333 x, 330 + 1.3333 (y − 46)). The face runs from SVG x 66 to 336; the seam covers SVG x 103.5–313.5.
  - **The face glow** is an HTML `div` behind the SVG: a radial ellipse centred on the face (SVG x 201) at the face line (`left 17.9%`, `top −30%`, `width 70%`, `height 60%` of the anvil box), with `blur(10px)` and `forge-flicker`. The card covers its upper half.
  - **The CSS sparks** are 6 spans leaving the seam's two ends, at 23–25% and 80–83% of the anvil box. They drift outward (±8 to 26px) and rise 170px.
- **The hot seam replaces the hot bar.** It is CSS on the COOD card, not part of the stage:
  - a 3px strip with gradient `#8E2A12 → #FF8A3D → #FFF1D6 → #FF8A3D → #8E2A12`
  - glow `0 0 10px 2px rgba(255,140,50,.6), 0 0 28px 6px rgba(232,100,30,.3)`
  - placed on the unclipped wrapper, so the glow shows and follows the chamfer

  Align the 3D heat (an emissive strip or point light on the face) to stage x 260–540 at y 330. Don't model a raised bar there, because the card stands on that spot.
- **The card is HTML above the canvas.** WebGL bloom renders only inside the canvas, so it cannot glow over the card. The card's bottom-edge glow must stay CSS (the seam). The scene can light the anvil face and bloom below and beside the seam. Anything it draws behind the card is hidden: emit sparks from the seam ends (x 240 and 540) outward, and don't render drops falling onto the face, because the CSS drip lands on the card's top edge.
- **Stacking and pointer events:**
  - **Order:** the forge block is its own stacking context (`relative z-[1]`), below the headline block (`z-[2]`) and the nav (`z-30`). Inside it, back to front:
    1. LightCone (zero-height layer on the face line)
    2. ForgeStage: fallback, then the canvas
    3. side cards (`z-[1]`)
    4. COOD figure (`z-[2]`), which holds the drip and splash (`z-[5]`), the stamp (`z-[3]`), the panel and the seam

    So the canvas is under the card, the card is above the canvas, and the drip is above the canvas. The stage is `aria-hidden` and `pointer-events-none`.
  - **Overlap:** the stage's top is 18px above the CTA row's bottom at every width (card top = CTA bottom + 40; stage top = card top − 58). Those 18px lie under the `z-[2]` headline block, which receives the clicks. The canvas can only get pointer events where no HTML sits above it: beside and below the card, and around the side cards.
  - **Rule: the canvas must never intercept clicks, taps or focus meant for the headline, the CTAs, the showcase or the nav.**
    - Keep the canvas inside the forge block's stacking context, under the cards: no raised z-index, no portal, nothing drawn outside the stage box.
    - Set `pointer-events: auto` on the `<canvas>` only, never on the stage wrapper.
    - Click-to-strike counts only hits on the canvas itself. Never use window or document click handlers.
    - The pointer turn may listen to `pointermove` on `window` with a passive listener, as the prototype does.
    - Don't copy the prototype's `touch-action: none`, which would block page scrolling over the anvil on phones. Never `preventDefault` pointer or touch events.
    - No `tabindex` on the canvas; it stays inside the `aria-hidden` stage.
- **Heat-scale tokens:** the scene reads these instead of hard-coding hex values. They are defined on the `.ember-forge` wrapper from the `(ember)` layout, not on `:root`. Read them once on mount from the stage element, e.g. `getComputedStyle(stageEl).getPropertyValue("--forge-heat-3").trim()` → `new THREE.Color(...)`.

  | Token | Value | Heat step | Already used for |
  |---|---|---|---|
  | `--forge-heat-0` | `#4A3A2E` | cold | — |
  | `--forge-heat-1` | `#8E2A12` | deep red | seam ends |
  | `--forge-heat-2` | `#E8641E` | orange | the open floor's border, the stamp |
  | `--forge-heat-3` | `#FF8A3D` | bright orange | seam shoulders, the anvil's rim highlight |
  | `--forge-heat-4` | `#FFD08A` | yellow-white, hottest token | — |
  | `--forge-bg` | `#0B0806` | page ground | clear colour / fog |

  The seam's white-hot centre (`#FFF1D6`) is hotter than any token. It stays a literal, the same as the old hot bar and the prototype's bar.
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
  7. Reuse the prototype's anvil path from `forge-3d-reference.html` (the same as `ANVIL_PATH` in AnvilStatic). Drop the prototype's hot bar. Frame the camera so the face line sits at stage y 330 and the face spans x 210–570; the fallback shows the drawing from the face down.
  8. The fire stream is now two CSS segments: 56px from the logo (it ends above the label), and a 36px drip from below the CTAs onto the card's top edge at x 390, with a CSS splash. Both are HTML above the canvas. The scene does not continue them.
  9. Render at the stage's full 780 × 482 box, even where the hero clips it below 780px viewport width. Shrinking the canvas to the visible part would misalign the anvil and the card.

## Decisions (approved)

1. Academy layout gets `generateMetadata` (title = academy name, no icon). /admin and /admin/login get the flame icon (via the group) and the "Admin" title.
2. The nav's "How it works" goes to the new forging strip (`id="how"`). The old landing section was renamed to `id="platform"` and kept for now.
3. EmberGrain removed from `/` only; it stays on /pricing and /academies.
4. Copy: step 02 is "We open your academy on Ember". "Spaced repetition review" became "floors that unlock in order", and the "Flexible plans" feature card became "Your own branding". Preview shows 320 XP, +50 XP, NEW RANK · Debugger, label "Focus streak".
5. Pricing: only "Get started" renamed to "Request early access". "Get in touch", "Talk to us" and the plan lines are untouched.
6. Components in `components/ember/`, pages in the `(ember)` route group, moved with `git mv` in their own commit.
7. Contrast fixes: locked floors `#756B61` → `#8A7F74` (4.78:1 on the rendered `#17110D` panel); "02 — HEAT" `#C9553A` → `#D9654A` (5.62:1 on the rendered `#0B0806`).
8. Every CTA says "Request early access" and points to `/#book` (the inquiry form's existing id).
9. (A.2) The academies stand on the anvil. The COOD card's bottom edge is the anvil's face line, and the hot bar became a CSS seam along that edge. "The anvil is about 1.2× the card" is read as the face being 1.2× the card, so the card never overhangs.
10. (A.2) The rank card is folded into the COOD card as one row, "NEW RANK · DEBUGGER +50 XP", plus "Jimmy, AI tutor: Ready for the next floor?" (shortened from "that loop finally clicked. Ready for the next floor?"). The card shows 3 floors: 2 locked, 1 open.
11. (A.2) Compact hero:
    - the headline is one line from 1100px (`clamp(88px, 8vw, 104px)`) and two lines below (`clamp(60px, 9vw, 96px)`)
    - the paragraph's max-width is 780px from 1100px, giving 2 lines
    - the logo stream is 56px and the drip 36px, with tighter gaps throughout

## Deviations from HANDOFF / hero-reference.html

- **Display font:** Big Shoulders with `opsz` pinned to 72 instead of "Big Shoulders Display", which no longer exists as a family.
- **Primary button glow:** the reference's `box-shadow` is clipped away by its own `clip-path`, so it never renders. The chamfer moved to an inner span and the glow is a `drop-shadow` on the link, which follows the cut. The same applies to the COOD panel's upward glow.
- **Intro animation:** the reference has none. A short CSS intro was added (label, copy, CTAs and showcase fade up; the h1 only rises and never starts hidden; "academy." glows in). It is disabled under reduced motion.
- **Navbar breakpoints (HANDOFF is silent):** full links from 1280px. From 768 to 1279px: wordmark, centred mark, the bordered CTA, and a Menu toggle holding the links. Below 768px the CTA also moves into the menu. The menu closes on Escape (focus returns to the toggle), on a click outside, and on link click. The nav is no longer sticky, because the fire stream is attached to it.
- **Composition (A.2, from the user's brief):** the academy cards stand on the anvil instead of sitting below it. The side cards are upright rather than tilted, 164–190px wide, at 70% opacity, each with an "Examples" caption, and hidden below 768px (HANDOFF said 860px). The COOD panel's old upward glow is gone, because the light now comes from the seam below. The "Forged on Ember" stamp sits 24px above the card's top-left so it clears "COOD" and the drip's landing point.
- **Anvil size:** tied to the card width (face = 1.2 × card), not to the viewport. On screens narrower than the 780px stage, the hero clips the stage's sides; at 390px most of the anvil's horn is cut off on the left.
- **Hero label:** the rules beside "The forge for learning academies" shrink to 32px below 640px and the label wraps.
- **Path label:** reads "FRONTEND DEV · THE TOWER". "Frontend dev" is the real COOD path name; "The tower" is still mockup wording.
- **Contrast:** the two colours listed under decision 7.

## Open items and placeholders

- `TODO(placeholder)` in `hero/AcademyShowcase.tsx`:
  - COOD floor names (the real ones exist only in the database; seeded floors are "Floor 1").
  - The XP, streak and progress numbers.
  - "The tower".
  - The fictional Atlas Languages and Studio North (non-interactive, aria-hidden, no links).
- Paragraph on phones: the A.2 brief asks for at most 3 lines below 1100px. That holds from 768 to 1099px, but at 390px the 19px paragraph takes 5 lines. Three lines in a 342px column would need about 15px text. Proposed alternative: 17px below 640px (about 4 lines), or accept 5.
- Not measured: a 768px window with a classic 15px desktop scrollbar (headless hides scrollbars). By calculation, the side cards keep about a 20px gutter there.
- Overlap: the forging strip (`#how`) and the old "How it works" section (`#platform`) tell the same story. Drop or redesign the old one when the lower sections get the forge treatment.
- The lower sections (features, proof strip, form, footer) still use the legacy `emberTheme.ts` colours and rounded shapes. They are slated for the forge redesign later.
- `ember-mark-three-tongues.svg` stays in this folder for a future "three roles" section.
- Out of scope, reported only:
  - The academy sidebar (`components/app/Sidebar.tsx`) and the academy login/register pages still hard-code an "E" mark and "Ember / Learning space". Students see Ember there.
  - /pricing still lists "Unlimited students" and "Priority AI tutor access".
  - Ember's scrollbar hover colour reads `--color-primary`, so it can show the last academy's colour after client-side navigation.
