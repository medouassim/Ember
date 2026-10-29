# Ember forge redesign: plan and decisions

Session A (done on branch `redesign/forge`): logo, favicon, navbar, hero layout with a static anvil, clean-up.
Session A.2 (done, superseded by A.3): the academies stood on the anvil in a compact hero.
Session A.3 (done): hybrid hero (the old hero's two-column layout, warmth and message, with the COOD card and no anvil) and a forge "How it works" section that now holds the anvil.
Session B (next): the React Three Fiber anvil inside `ForgeStage`, in the "How it works" section.

HANDOFF.md stays the source of truth for visuals and copy, except where a decision below overrides it. This file records how it was wired into the repo, what was decided, and what Session B must respect.

## Routes and file layout

Ember-side pages live in the `(ember)` route group. URLs did not change.

```
client/src/app/
  (ember)/layout.tsx          server: next/font (3 families), forge.css, Ember metadata + icons, .ember-forge wrapper
  (ember)/forge.css           forge token values, the border-colour fix, keyframes, reduced-motion rules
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
  emberTheme.ts         legacy TS colour constants (EMBER_GRADIENT, EMBER_DEEP, … also used by the hero) + NAV_LINKS, EARLY_ACCESS_*, FORGE_FOCUS
  TempLanding.tsx       client: the old sections below "How it works" (features, proof strip, form), GSAP ScrollTrigger
  InquiryForm.tsx, EmberGrain.tsx, EmberSparks.tsx
  hero/ForgeHero.tsx    server: the old hero's warm glow, label, h1, copy, CTAs (left), COOD card (right)
  hero/AcademyShowcase.tsx  server: the COOD card (rank row, Jimmy note, path label, 3 floors, stamp, warm bloom)
  forge/ForgeSection.tsx  server: "How it works", id="how": h2, subline, ForgeStage, the four steps
  forge/forgeGeometry.ts  plain module: stage size and the anvil's place in it (shared by server and client)
  forge/ForgeStage.tsx  client: the anvil slot (contract below)
  forge/AnvilStatic.tsx server: flat SVG anvil with the hot bar + static CSS bar glow + CSS sparks from the bar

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
| `--forge-heat-1` … `-4` | `forge-heat-1` … `forge-heat-4` | `#8E2A12`, `#E8641E`, `#FF8A3D`, `#FFD08A` |

`--forge-heat-0` (`#4A3A2E`) was removed in A.3: its only user was the old forging strip. HANDOFF still lists the value if the cold end is needed again.

Rule (A.3, replaces HANDOFF's "hottest colour only on the main CTA"): the primary CTA (`ForgeButton variant="primary"`) is filled with the old landing's orange gradient, `EMBER_GRADIENT` = `linear-gradient(135deg, #FF5E1A, #FFC145)`, with a warm `drop-shadow` glow. Use it once per view.

One-off mockup colours (card browns, the locked floors' border) stay as literal values in the component that uses them, as in hero-reference.html.

**Border colours:** `globals.css` has `* { border-color: var(--color-border) }` outside any cascade layer. Unlayered rules beat every Tailwind utility, so `border-forge-*` and `border-[#…]` classes never applied. A.3 fixes this on Ember pages only. forge.css sets `.ember-forge [class*="border-forge-"] { border-color: revert-layer }`, so any element with a `border-forge-*` class gets its utility colour back. The card's two literal border colours are inline styles. Other `border-*` colour classes on Ember pages (footer, inquiry form, admin login, TempLanding) are untouched and still render `#2E2E2E`; see open items.

Keyframes and classes in forge.css:
- `forge-spark`, drifting by `--forge-spark-dx` and rising `--forge-spark-rise` (AnvilStatic sets `-25cqw`, a quarter of the anvil box's width)
- `forge-intro` (opacity + rise, delay via `--forge-intro-delay`)
- `forge-intro-move` (rise only, used on the h1)
- `forge-ignite`, a `drop-shadow` flare on the gradient half of the h1. It is a filter because a `text-shadow` would paint over text whose fill is a clipped background. At rest it is `drop-shadow(0 0 8px rgba(255,138,61,.45))`, the old hero's resting glow.

Under `prefers-reduced-motion: reduce` all animations stop and every spark is hidden (measured: 0 running animations).

## Fonts

Loaded with `next/font/google` in `app/(ember)/layout.tsx` only, so academy pages never request them (verified again in A.3 on a fresh load: 0 font files and 0 forge rules on `/academies/cood`).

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

## The hero (A.3)

- **Layout:** the old hero's (main @ `21114a4`). From 1024px it is a grid `minmax(0,1fr) 340px` with a 64px gap, `items-center`, so the card is centred against the text column (measured offset 0–1px). Below 1024px it stacks: the text, then the card centred below it.
- **Text column:**
  - mono label "The forge for learning academies"
  - h1 "We help you build your own learning platform." in Big Shoulders black, uppercase, `clamp(44px, 5.6vw, 76px)`; "your own learning platform." in `EMBER_GRADIENT`
  - paragraph 17px, 19px from 768px; XP, AI tutor and leaderboard in `#FFC145` (the old `EMBER_AMBER`)
  - CTAs: primary "Request early access", secondary "See COOD, forged on Ember →" (`/academies/cood`)
- **Warmth:** the old glow, unchanged: a 700px circle, `radial-gradient(circle, #FF5E1A, transparent 70%)`, `opacity .25`, `blur(140px)`, centred at 1/3 of the hero's height. The hero wrapper uses `overflow-x: clip`, so the glow is clipped sideways (no horizontal scroll) but spreads up behind the nav without a hard edge. The card has its own warm bloom, the old preview card's: `-inset-6`, `radial-gradient(circle, #FF5E1A, transparent 70%)`, `opacity .3`, `blur-3xl`.
- **The COOD card** is unchanged in content and still a `<figure>` with an sr-only caption and its mock numbers `aria-hidden`. It is 340px wide (the full column) and has no seam, drip or anvil. The "Forged on Ember" stamp sits 24px above its top-left, at −16px left below 640px and −32px from 640px, so it stays on screen at 390px.

## ForgeStage slot contract (for Session B)

```tsx
// client/src/components/ember/forge/forgeGeometry.ts  (plain module, shared by server and client)
export const FORGE_STAGE_MAX_WIDTH = "640px";
export const FORGE_STAGE_ASPECT = "640 / 240";
export const FORGE_ANVIL_LEFT = "23.594%";   // AnvilStatic's drawing box in % of the stage
export const FORGE_ANVIL_TOP = "28.333%";
export const FORGE_ANVIL_SPAN = "59.375%";
// client/src/components/ember/forge/ForgeStage.tsx  ("use client")
type ForgeStageProps = { fallback: React.ReactNode };   // the only prop, required (unchanged)
// client/src/components/ember/forge/AnvilStatic.tsx   (server component, no props)
// used in client/src/components/ember/forge/ForgeSection.tsx, between the subline and the steps:
//   <ForgeStage fallback={<AnvilStatic />} />
```

The `fallback` prop is unchanged. The geometry exports changed, because the stage no longer depends on the card. Removed: `FORGE_STAGE_WIDTH`, `FORGE_BELOW_FACE`, `FORGE_ANVIL_WIDTH`, `FORGE_SIDE_OFFSET` and the `--forge-card-w` variable.

- **Location:** inside `ForgeSection` (`<section id="how">`, the only element with that id), after the h2 "How it works" and its subline (`mt-8`) and before the four steps (`mt-10`). The section sits directly under the hero.
- **Box:** ForgeStage is in normal flow: `relative mx-auto w-full overflow-hidden`, `max-width: 640px`, `aspect-ratio: 640 / 240`. Its height is fixed by its width, so mounting the scene cannot shift layout. `overflow: hidden` keeps everything inside the box.
- **Measured** in headless Chrome at device scale 1, scrollbars hidden:

  | Viewport | Stage size | Stage x (page) | Stage y (page) | Section y (page) | Section height |
  |---|---|---|---|---|---|
  | 1440 × 900 | 640 × 240 | 400–1040 | 725–965 | 535–1261 | 726 |
  | 1350 × 754 | 640 × 240 | 355–995 | 725–965 | 534–1261 | 726 |
  | 1280 × 720 | 640 × 240 | 320–960 | 717–957 | 527–1253 | 726 |
  | 1024 × 768 | 640 × 240 | 192–832 | 766–1006 | 584–1326 | 742 |
  | 768 × 1024 | 640 × 240 | 64–704 | 968–1208 | 796–1882 | 1086 |
  | 390 × 844 | 342 × 128 | 24–366 | 1176–1304 | 976–2074 | 1098 |

- **Stage units:** origin at the stage's top-left; 1 unit = 1px at the full 640px stage. Everything scales by `stage width / 640`, which is 0.534 at 390px.

  | Element | x | y |
  |---|---|---|
  | Stage | 0–640 | 0–240 |
  | AnvilStatic drawing box (SVG viewBox 0 0 380 160) | 151–531 | 68–228 |
  | Anvil silhouette (SVG x 2–336, y 46–158) | 153–487 | 114–226 |
  | Anvil face line (SVG y 46, x 66–336) | 217–487 | 114 |
  | **Hot bar** (SVG rect x 112, y 30, 160 × 14, rx 3) | 263–423 (centre 343) | 98–112 |
  | Bar glow (static CSS ellipse, 440 × 110 units, `blur(12px)`) | 123–563 | 50–160 |
  | Sparks (5, from the bar's top edge) | 276, 307, 341, 368, 402 | rise from 98 to ≈ 3 |
  | Base line (SVG y 124, x 98–286) | 249–437 | 192 |

  SVG → stage mapping: (x, y) → (151 + x, 68 + y). The drawing is placed so that the silhouette's bounding box (SVG x 2–336, centre 169) is centred on the stage (x 320), the way `forge-3d-reference.html` centres the extruded anvil on its group origin. The bar is therefore 23 units right of the stage centre.
- **What AnvilStatic draws (the 3D alignment target):**
  - an inline `<svg viewBox="0 0 380 160">`, not an image: the iron body (`ANVIL_PATH`, the prototype's silhouette, unchanged), the rim line along the face, the base line, and the hot bar (gradient `#8E2A12 → #FF8A3D → #FFF1D6 → #FF8A3D → #8E2A12`, with a `#FFE2B0` 50% outline), as in hero-reference.html
  - the bar glow, an HTML `div` behind the SVG: `radial-gradient(ellipse, rgba(255,230,180,.9), rgba(255,140,50,.6) 28%, rgba(142,42,18,.25) 55%, transparent 72%)` with `blur(12px)`. It is static, with no flicker.
  - 5 CSS sparks (`forge-spark`) leaving the bar's top edge, rising a quarter of the drawing box's width in container units, hidden under reduced motion
- **The hot bar is part of the 3D scene again.** Model it as in `forge-3d-reference.html` (the emissive gradient bar on the face) and frame the camera so the bar covers stage x 263–423 at y 98–112 and the face line sits at y 114 from x 217 to 487. The scene's bloom and point light replace the CSS bar glow.
- **No longer applies:** the A.2 rules "the seam stays CSS", "the card is HTML above the canvas" and "don't render drops onto the face" are void. There is no card, seam, drip or splash over the stage; nothing HTML is layered above the canvas.
- **Stacking and pointer events:**
  - **Order** inside ForgeStage, back to front: the fallback (`absolute inset-0`), then the canvas (`absolute inset-0`). The stage creates no z-index and nothing overlaps it: the subline is 32px above it and the steps 40px below it, both in normal flow.
  - **Rule: the stage must never block page scroll or clicks.**
    - The stage wrapper stays `aria-hidden` and `pointer-events: none`.
    - Set `pointer-events: auto` on the `<canvas>` only, if click-to-strike or the pointer turn is kept. Click-to-strike counts only hits on the canvas itself; never use window or document click handlers.
    - The pointer turn may listen to `pointermove` on `window` with a passive listener, as the prototype does.
    - No `wheel` listener and no zoom or orbit controls, so scrolling over the stage scrolls the page.
    - Don't copy the prototype's `touch-action: none`, which would block page scrolling over the anvil on phones. Never `preventDefault` pointer, touch or wheel events.
    - No `tabindex` on the canvas; it stays inside the `aria-hidden` stage.
- **Heat-scale tokens:** the scene reads these instead of hard-coding hex values. They are defined on the `.ember-forge` wrapper from the `(ember)` layout, not on `:root`. Read them once on mount from the stage element, e.g. `getComputedStyle(stageEl).getPropertyValue("--forge-heat-3").trim()` → `new THREE.Color(...)`.

  | Token | Value | Heat step | Also used for |
  |---|---|---|---|
  | `--forge-heat-1` | `#8E2A12` | deep red | step 01 (RAW) border, the bar's ends |
  | `--forge-heat-2` | `#E8641E` | orange | step 02 (HEAT), the open floor's border, the stamp |
  | `--forge-heat-3` | `#FF8A3D` | bright orange | step 03 (SHAPE), the bar's shoulders, the hero label |
  | `--forge-heat-4` | `#FFD08A` | yellow-white, hottest token | step 04 (TEMPER), the card's numbers |
  | `--forge-bg` | `#0B0806` | page ground | clear colour / fog |

  The bar's white-hot centre (`#FFF1D6`) is hotter than any token. It stays a literal, as in the prototype.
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
  4. The stage starts at the fold or below it at every measured size (page y 717 or lower, 3px above the fold at 1280 × 720). Import the chunk only when the stage comes within about one viewport of the screen (IntersectionObserver with a root margin), and pause rendering while it is off-screen.
  5. Cap DPR at 2 and keep particle counts modest.
  6. Follow the pointer rule under "Stacking and pointer events".
  7. Use a transparent canvas or clear colour `#0B0806` (`--forge-bg`) so it blends with the page.
  8. Reuse the prototype's anvil path and hot bar from `forge-3d-reference.html` (the same as `ANVIL_PATH` and the bar rect in AnvilStatic), framed as in the stage-units table.
  9. The prototype's molten drops fall "from the Ember logo"; there is no logo stream any more. Drop them or start them inside the stage.

## Removed in A.3, and why

- **Anvil in the hero** (the forge block, `--forge-card-w`, the anvil spacer): the hero returned to the old two-column layout. The anvil now lives in "How it works".
- **Hot seam on the card:** the card no longer stands on the anvil, so the hot bar came back on the anvil instead.
- **Side example academies and their "Examples" captions** (Atlas Languages, Studio North): fictional tenants with no place in the two-column hero.
- **Fire stream** (EmberNav's `stream` prop, `.forge-stream`, `.forge-drop`, `forge-flow`, `forge-fall`) and **drip and splash** (`.forge-drip-drop`, `.forge-splash`, their keyframes and variables): they carried the fire from the logo onto the card on the anvil. The flame logo stays in the nav.
- **`hero/LightCone.tsx`:** replaced by the old hero's warm radial glow.
- **`forge-flicker`:** its only users were LightCone and the A.2 face glow. The new bar glow is static.
- **`hero/ForgeStages.tsx`** (the Raw/Heat/Shape/Temper strip): replaced by the four steps in ForgeSection, which now carries `id="how"`.
- **The old "How it works" section in TempLanding** (`id="platform"`, its four steps Ember, Academy Directory, An Academy, Instructors, and its GSAP code): replaced by ForgeSection, written as the owner's journey.
- **`--forge-heat-0` and its `forge-heat-0` utility:** only ForgeStages used them.
- **`FORGE_STAGE_WIDTH`, `FORGE_BELOW_FACE`, `FORGE_ANVIL_WIDTH`, `FORGE_SIDE_OFFSET`:** all derived from the card width, which no longer sizes the stage.

## Decisions (approved)

1. Academy layout gets `generateMetadata` (title = academy name, no icon). /admin and /admin/login get the flame icon (via the group) and the "Admin" title.
2. The nav's and footer's "How it works" links go to `/#how`. Since A.3 that is ForgeSection; the old strip and the old `#platform` section are gone.
3. EmberGrain removed from `/` only; it stays on /pricing and /academies.
4. Copy: "Spaced repetition review" became "floors that unlock in order", and the "Flexible plans" feature card became "Your own branding". Preview shows 320 XP, +50 XP, NEW RANK · Debugger, label "Focus streak".
5. Pricing: only "Get started" renamed to "Request early access". "Get in touch", "Talk to us" and the plan lines are untouched.
6. Components in `components/ember/`, pages in the `(ember)` route group, moved with `git mv` in their own commit.
7. Contrast fixes: locked floors `#756B61` → `#8A7F74` (4.78:1 on the rendered `#17110D` panel); the deep-red step label `#C9553A` → `#D9654A` (5.62:1 on the rendered `#0B0806`). Since A.3 that label is "01 — RAW", whose border is heat-1.
8. Every CTA says "Request early access" and points to `/#book` (the inquiry form's existing id).
9. (A.2) The rank card is folded into the COOD card as one row, "NEW RANK · DEBUGGER +50 XP", plus "Jimmy, AI tutor: Ready for the next floor?" (shortened from "that loop finally clicked. Ready for the next floor?"). The card shows 3 floors: 2 locked, 1 open.
10. (A.3) Hybrid hero: the old hero's layout, warmth and message, with the COOD card on the right and no anvil. Copy: label "The forge for learning academies"; h1 "We help you build your own learning platform."; paragraph "Build the school you wish you had. Instructors create the courses, students earn their way through it — XP, AI tutor, leaderboard included."
11. (A.3) The primary CTA uses the old orange gradient and glow (see the rule under Tokens).
12. (A.3) "How it works" is ForgeSection: the anvil stage above four steps, RAW (heat-1), HEAT (heat-2), SHAPE (heat-3) and TEMPER (heat-4), with the owner-journey copy from the A.3 brief. Subline: "Four steps from what you teach to your own academy on Ember."

## Deviations from HANDOFF / hero-reference.html

- **Display font:** Big Shoulders with `opsz` pinned to 72 instead of "Big Shoulders Display", which no longer exists as a family. The A.3 h1 keeps the display font, uppercase, rather than the old hero's sentence-case bold sans.
- **Primary button:** the old orange gradient instead of the hottest heat colour (decision 11). The reference's `box-shadow` would be clipped away by its own `clip-path`. The chamfer is on an inner span and the glow is a `drop-shadow` on the link, which follows the cut; the focus outline sits on the unclipped link.
- **Intro animation:** the reference has none. A short CSS intro was added (label, copy, CTAs and card fade up; the h1 only rises and never starts hidden; the gradient words flare). It is disabled under reduced motion.
- **Navbar breakpoints (HANDOFF is silent):** full links from 1280px. From 768 to 1279px: wordmark, centred mark, the bordered CTA, and a Menu toggle holding the links. Below 768px the CTA also moves into the menu. The menu closes on Escape (focus returns to the toggle), on a click outside, and on link click. The nav is still not sticky. It stopped being sticky when the fire stream hung from it, and A.3 did not change that.
- **Hero label:** at 390px "The forge for learning academies" wraps to two lines.
- **Path label:** reads "FRONTEND DEV · THE TOWER". "Frontend dev" is the real COOD path name; "The tower" is still mockup wording.
- **Contrast:** the two colours listed under decision 7.

## Open items and placeholders

- `TODO(placeholder)` in `hero/AcademyShowcase.tsx`:
  - COOD floor names (the real ones exist only in the database; seeded floors are "Floor 1").
  - The XP, streak and progress numbers.
  - "The tower".
- **Border colours elsewhere on Ember pages:** the global `* { border-color }` rule still overrides the remaining `border-*` colour classes on Ember pages. Examples: `border-white/10` in TempLanding and the footer, and `border-[#2E2620]` plus `focus:border-[#FF8A3D]` in InquiryForm and the admin login, whose focus border therefore never shows. Not changed in A.3, because those components were out of scope. Extending the forge.css rule to them would fix it.
- Not measured: a window with a classic 15px desktop scrollbar (headless hides scrollbars).
- The lower sections (features, proof strip, form, footer) still use the legacy `emberTheme.ts` colours and rounded shapes. They are slated for the forge redesign later.
- `ember-mark-three-tongues.svg` stays in this folder for a future "three roles" section.
- Out of scope, reported only:
  - The academy sidebar (`components/app/Sidebar.tsx`) and the academy login/register pages still hard-code an "E" mark and "Ember / Learning space". Students see Ember there.
  - /pricing still lists "Unlimited students" and "Priority AI tutor access".
  - Ember's scrollbar hover colour reads `--color-primary`, so it can show the last academy's colour after client-side navigation.
