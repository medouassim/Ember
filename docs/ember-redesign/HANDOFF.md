# Ember landing redesign: forge hero, logo, 3D anvil

This folder contains the design decisions and reference files for the new Ember landing page hero.
Implement it in the existing project. The files here are references, not code to paste in as-is.

## Context

Ember is a multi-tenant SaaS where anyone can run their own gamified online academy. COOD is the first academy running on it.
Students never see Ember (Shopify model), so this forge identity is only for Ember's own landing page and owner-facing surfaces, never inside an academy.

The new visual concept is a **blacksmith forge**: the Ember logo is a flame, a stream of molten fire pours from its tip down onto an anvil in the hero, and academies are what gets forged. The metaphor should be felt, not overdone: no swords, medieval fonts or stone textures.

## Files in this folder

| File | What it is |
|---|---|
| `ember-logo.svg` | Primary logo mark ("Molten drop"), heat gradient. Viewbox 64x96. |
| `ember-logo-mono.svg` | Same mark, single color (`currentColor`), for light backgrounds, favicon, small sizes. |
| `ember-mark-three-tongues.svg` | Secondary mark, NOT used yet. Keep it in assets for a future "three roles" section. |
| `hero-reference.html` | Static mockup of the full hero (open it in a browser). Layout, copy, colors, spacing and CSS animations are the reference. The flat SVG anvil in it is a placeholder for the 3D forge. |
| `forge-3d-reference.html` | Working Three.js prototype of the 3D anvil (open it in a browser). Port this to React Three Fiber. |

## Before writing code

1. Explore the current project: framework and version (Next.js app or pages router, or Vite), React version, styling approach (Tailwind, CSS modules, etc.), and where the landing page, navbar and footer live.
2. Audit the existing landing page and list what will be replaced, kept or removed. Do not touch auth, tenant routing, academy pages or any backend logic.
3. Propose a short plan (files to create or change, packages to add) and wait for my confirmation before implementing.

Follow the project's existing conventions (folder structure, styling system, component patterns). Build it right once: typed, clean components, no throwaway hacks.

## Design tokens

Colors:
- Background (iron black): `#0B0806`
- Surface: `#16110E` / `#17110D`, borders `#2A221C`, `#2E241D`, `#3A2E25`
- Text: `#EDE6DD`, muted text `#B8AEA3`, quiet labels `#9C9086`
- Heat scale (meaningful, from cold to hottest): `#4A3A2E` → `#8E2A12` (deep red) → `#E8641E` (orange) → `#FF8A3D` (bright orange) → `#FFD08A` (yellow-white, hottest)
- Rule: the hottest color on screen is reserved for the single most important element (the main CTA button).

Typography (load with `next/font/google` if Next.js):
- Display / headlines / wordmark: **Big Shoulders Display** (800, 900), uppercase for the hero headline and the "EMBER" wordmark.
- Body and UI: **IBM Plex Sans** (400, 500, 600).
- Small technical labels inside the product preview: **IBM Plex Mono** (400, 500).

Shapes:
- Primary button and main panels use chamfered (cut) corners via `clip-path: polygon(...)` instead of rounded corners. See the reference for exact polygons.

## Hero structure (top to bottom)

1. **Navbar**: "EMBER" wordmark on the left; logo mark alone in the exact center; nav links (How it works, Academies, Pricing) and a bordered "Request early access" button on the right. No bottom border.
2. **Fire stream**: a thin animated line of molten fire starting exactly at the logo's bottom tip and flowing down (animated repeating gradient + a few falling glowing drops, fading out at the bottom). See `.stream` and `.drop` in the reference.
3. **Centered headline block**: small label "The forge for learning academies", headline "Forge your academy." (the word "academy." in glowing orange), one paragraph, two buttons: primary "Request early access" (hottest color, chamfered, glow) and secondary "See COOD, forged on Ember" (bordered, heats up to orange on hover).
4. **Light cone + forge**: a warm, softly flickering cone of light widening downward behind the headline, ending on the anvil.
5. **The 3D anvil** (see next section) where the fire lands, with sparks rising from the hot metal.
6. **Academy cards** below the anvil: COOD in the center (tower of floors, current floor glowing, "Forged on Ember" stamp, rank card overlapping), two dimmed tilted cards on the sides showing other academies with their own brand colors. On screens below ~860px, hide the side cards.
7. **Forging stages strip**: four columns (Raw / Heat / Shape / Temper) whose top borders follow the heat scale, each step hotter than the previous.

Copy: use the text from `hero-reference.html`.

## The 3D forge (React Three Fiber)

Port `forge-3d-reference.html` to React Three Fiber:
- Packages: `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`. Pick versions compatible with the project's React version (R3F v9 for React 19, v8 for React 18).
- The anvil is built in code: the 2D anvil silhouette is extruded with `ExtrudeGeometry` (bevel on). Reuse the exact path coordinates and scale from the prototype.
- Materials: dark metallic iron (`MeshStandardMaterial`, high metalness, medium roughness) plus a warm environment for reflections; the hot bar uses an emissive heat gradient (white center, red ends).
- Lights: warm point light at the hot bar (flickering), orange rim light from behind, faint cool key light from the front-left.
- Effects: `Bloom` from `@react-three/postprocessing` so the metal and sparks glow.
- Particles: sparks rising from the bar (continuous trickle + a bigger burst every few seconds, like a hammer strike), and molten drops falling onto the bar from above, visually continuing the fire stream from the logo.
- Interaction: the anvil turns slightly toward the pointer; clicking it triggers a spark burst.
- Background must blend seamlessly with the page (`#0B0806`, transparent canvas or matching color).

Performance and accessibility (required):
- Load the 3D scene client-side only and lazily (for Next.js: `dynamic(() => import(...), { ssr: false })`), with a static fallback (an image or the flat SVG anvil from the reference) while loading and when WebGL is unavailable.
- Respect `prefers-reduced-motion`: no particles, no flicker, no idle animation.
- Cap device pixel ratio at 2, keep particle counts modest, and pause rendering when the hero is off-screen.
- Decorative 3D and the stream are `aria-hidden`; the canvas must not block clicks on real content.

## Clean-up on the existing landing page

- Remove the floating decorative icons (compasses, palettes, music notes, flasks, books, code brackets) everywhere on the page.
- Make the call to action consistent: everywhere it currently says "Deploy your academy" or "Request Demo", use "Request early access".
- Replace any old Ember logo with `ember-logo.svg` (navbar) and generate a favicon from `ember-logo-mono.svg` or the gradient version.
- Leave the other sections (features, COOD showcase, form, footer) in place for now; they will be redesigned in the same forge language later. Only align them with the new fonts and color tokens if it is a trivial change.

## Placeholders to flag

The mockup contains invented demo content. Keep it clearly marked with a `TODO` comment so it gets replaced:
- COOD floor names, XP and streak numbers in the product preview (use real COOD path and floor names if they exist in the codebase).
- Side academies "Atlas Languages" and "Studio North" are fictional examples.

## Done means

- The hero matches `hero-reference.html` visually on desktop and works on mobile (no horizontal scroll, readable text, side cards hidden).
- The 3D anvil matches `forge-3d-reference.html` and runs smoothly, with fallback and reduced-motion handling.
- No regressions elsewhere: build passes, lint and type checks pass, other pages untouched.
