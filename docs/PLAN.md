# Phased Implementation Plan
## KAZAN — 3D Cinematic Restaurant Website (`E:\demo\resturent`)

> **Companion Specs:** [PRD.md](./PRD.md) | [TRD.md](./TRD.md)
> **Scope:** Phase 1 — Frontend Design, Three.js 3D Scenes, Scrolltide Motion Choreography & Interactive Mock State

---

## Execution Roadmap Overview

```mermaid
flowchart LR
  P0["Phase 0<br/>Scaffold & Tokens"] --> P1["Phase 1<br/>Art Assets & 3D Engine"]
  P1 --> P2["Phase 2<br/>Preloader & Hero 3D Turntable"]
  P2 --> P3["Phase 3<br/>3D Table Builder & Spaces"]
  P3 --> P4["Phase 4<br/>3D Menu Book & Booking + 3D Floor"]
  P4 --> P5["Phase 5<br/>Jade Bar, Specials, Split & Footer"]
  P5 --> P6["Phase 6<br/>Responsive, A11y & Visual QA"]
```

---

## Phase 0: Workspace Scaffolding, Design Tokens & Core Shell
**Goal:** Establish a clean, zero-warning React 19 + TypeScript + Vite 6 + Tailwind v4 foundation in `E:\demo\resturent`.
- Initialize Vite React-TS project in `E:\demo\resturent` with manual chunk splitting (`three`, `r3f`, `gsap`, `lenis`, `motion`).
- Install dependencies: `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, `lenis`, `motion`, `zustand`, `lucide-react`, `tailwindcss`, `@tailwindcss/vite`.
- Configure Google Fonts (`Cormorant Garamond`, `Plus Jakarta Sans`, `JetBrains Mono`) with `preconnect` and font preloading.
- Author `src/styles/tokens.css` (Obsidian `#0B0A09`, Travertine `#F3ECE1`, Burnished Saffron `#E09132`, Smoked Jade `#1E463D`, Chili Lacquer `#C43E2F`, fluid typography scales) and `src/styles/global.css` (Scroll-Driven Animations, native `<dialog>` scroll containment, `@starting-style`, `prefers-reduced-motion`, `forced-colors`).
- Create `src/config/brand.ts`, `src/types/restaurant.ts`, `src/store/useRestaurantStore.ts` (persisted Table Cart, Active Dish, Reservation Draft, Motion Pause), and `src/services/` mock repositories.
- Build `NativeDialog`, `Navbar`, `MobileNavDrawer`, `TableLedgerDrawer`, and `LiveTickerBar`.
- **Checkpoint:** `npm run build` succeeds cleanly; sticky adaptive header and drawers work on desktop & mobile.

---

## Phase 1: Art-Directed Culinary Visual Assets & Shared 3D WebGL Engine
**Goal:** Produce cohesive, dark-luxury culinary imagery/textures and initialize the single-context Three.js engine.
- Generate cohesive, art-directed imagery saved in `public/assets/` (optimized WebP, matched lighting & obsidian/brass mood):
  - **6 Hero + Table Overhead Dishes:** Black Truffle Xiao Long Bao, Sichuan Red Oil Wontons, Charred Yuzu Kung Pao Prawns, Jade Lobster Har Gow, Lychee-Wood Peking Duck, Wok-Seared Black Pepper Wagyu (plus 6–8 additional menu plate variants for the Table Builder).
  - **8 Chiaroscuro Craft Cocktails:** For *The Jade Bar* tilted card deck.
  - **Architectural & Kitchen Photography:** Open flame wok hearth, delicate bamboo steam craft, dim sum atelier, smoked jade bar, long communal table, private cellar.
- Build `src/three/SharedCanvas.tsx` (single WebGL2 `<Canvas>` + `@react-three/drei` `<View.Port />`), `WebGLErrorBoundary.tsx`, `useGraphicsTier.ts`, `useViewVisibility.ts`, and `useLenisGsap.ts`.
- **Checkpoint:** Single WebGL2 canvas renders smoothly with Lenis smooth scroll and zero context warnings.

---

## Phase 2: 3D Hearth Preloader & Hero 3D Scroll-Scrubbed Turntable
**Goal:** Deliver the signature first impression that immediately outperforms the reference video.
- Build `Preloader.tsx` + `PreloaderEmberScene.tsx` (GLSL rising ember particles, calligraphic `KAZAN` emblem, `<= 1.6s` auto-reveal, skip button, `sessionStorage` once-per-visit).
- Build `HeroTurntableSection.tsx` + `HeroTurntableScene.tsx`:
  - Sculpted 3D walnut & brushed-brass Lazy Susan turntable with engraved rim `CanvasTexture`.
  - 6 elevated 3D glazed ceramic bowls with crisp circular culinary textures & contact shadows.
  - Volumetric GLSL rising steam wisps + `AuroraEmberShader` ambient atmosphere crossfade.
  - Scrolltide pinned scroll choreography (overhead centered → tilted `50°` spotlight glide) + click-any-bowl rotation + keyboard navigation.
  - 3D-projected floating radial ingredient callout pins with thin hairline brass leader lines + direct `Add to My Table` button.
- **Checkpoint:** Silky 60fps desktop & responsive mobile hero choreography; dish switching crossfades ambient GLSL shader and updates ingredient pins accurately.

---

## Phase 3: "Set Your Own Table" 3D Builder, Kitchen Craft & Expandable Spaces
**Goal:** Build the tactile dining table configurator and editorial rhythm contrast breaks.
- Build `SetYourTableSection.tsx` + `TableBuilderScene.tsx` on Warm Travertine (`#F3ECE1`):
  - Three.js circular travertine/walnut dining table with parabolic 3D plate flight & dampened settle animations (`1–8` radial slots).
  - Raycast hover/click directly on plated 3D dishes + categorized menu with dietary filter chips + live rolling **"Your Table" Tasting Ledger** + bottom Quick Cravings strip.
- Build `KitchenAndFeastsSection.tsx`: Full-bleed dark editorial kitchen banner with parallax depth + 3 curated Feast Bundle cards wired to 1-click **"Load Feast onto Table"**.
- Build `SpacesGallerySection.tsx`: 5 expandable spring-physics vertical strips on desktop + CSS scroll-driven snap cards on mobile.
- **Checkpoint:** Adding/removing dishes or loading a Feast Bundle smoothly animates 3D plates onto the table and syncs live totals with the Navbar Pill & Ledger Drawer.

---

## Phase 4: True 3D Page-Flipping Menu Book & Reservation Studio + 3D Floorplan
**Goal:** Craft the interactive curved-page 3D Menu Book and end-to-end Reservation Studio.
- Build `MenuBookSection.tsx` + `MenuBook3DScene.tsx`:
  - Hardcover obsidian leather & gold-foil book with 7 subdivided `PlaneGeometry` curved page meshes driven by custom `pageCurl.glsl.ts` vertex deformation & gutter shadow shading.
  - High-DPI offscreen `CanvasTexture` spread renderer (6 full illustrated spreads, rendered cleanly via `scheduler.yield()`).
  - Chapter tab controls, drag/click flip gestures, and an **"Accessible Quick Menu"** searchable `<dialog>` mirror.
- Build `ReservationSection.tsx` + lazy-loaded `Floorplan3DScene.tsx` modal:
  - Zone selector with dynamic photography, 7-day date pills, guest stepper, mock live availability slots, occasion tags, and attached Table Builder summary badge.
  - **`Explore Floorplan in 3D`** native `<dialog>` launching an interactive low-poly obsidian & brass Three.js restaurant floorplan where guests pick their exact table (`M1–M6`, `T1–T4`, `W1–W3`, `V1`).
  - Mock submission displays a **Gold-Foil Digital Reservation Pass** (`#KZN-xxxx`) with real `.ics` Calendar download.
- **Checkpoint:** Pages curl naturally in 3D without z-fighting; 3D floorplan table selection syncs back into the booking form and exports a valid `.ics` invite.

---

## Phase 5: The Jade Bar Cocktail Deck, Chef Specials, Moods, Fire/Steam Split & WebGL Footer
**Goal:** Complete the lower-page cinematic storytelling journey.
- Build `CocktailBarSection.tsx`: Angled smoked-jade ticker + scroll-linked cycling headline (`SERIOUSLY / DANGEROUSLY / POETICALLY / UNFORGETTABLY CRAFTED.`) + velocity-tilted 8-card 3D cocktail deck + native `[popover]` flavor matrix & zero-proof toggle.
- Build `ChefSpecialsSection.tsx`: Obsidian & brass radial GLSL sunburst spotlight showcase with Pause/Play controls.
- Build `NightMoodsSection.tsx`: Weekly ambiance schedule carousel + pausable opposing outline/solid kinetic typographic marquee.
- Build `FireVsSteamSection.tsx`: Full-bleed draggable & keyboard-operable (`role="slider"`) brass split comparison curtain layering subtle Fire ember shimmer vs. Jade steam drift.
- Build `FooterSection.tsx` + `FooterMeshScene.tsx`: Scrolltide-inspired slow-flowing WebGL silk mesh-gradient footer, *"Let's Raise a Glass Together."*, structured navigation, and client-validated VIP newsletter form.
- **Checkpoint:** Complete uninterrupted scroll from Preloader → Footer with balanced visual pacing and rhythmic dark/stone transitions.

---

## Phase 6: Responsive Mobile Polish, Accessibility Audit & Live Visual QA
**Goal:** Verify engineering quality, responsiveness, and visual polish across real viewports.
- Run `npx tsc --noEmit` and `npm run build` (verify bundle chunking and zero warnings/errors).
- Launch Vite dev/preview server and inspect interactively via Browser Subagent on:
  - **Desktop (`1440×900`)**: Scroll all 12 sections, test 3D turntable clicks, add/remove dishes on 3D table, flip 3D menu book spreads, pick a table in the 3D floorplan modal, drag Fire-vs-Steam slider, verify zero console or WebGL errors.
  - **Mobile (`390×844`)**: Verify zero horizontal overflow, sticky Table Builder UX, touch targets `>= 44×44px`, mobile `<dialog>` drawer, and adaptive DPR performance.
- Verify keyboard-only Tab flow, native `<dialog>` `Esc`/light-dismiss behavior, Pause Motion toggle, and `@media (prefers-reduced-motion: reduce)` graceful degradation.

---

## Key Alignment Decisions Before Building

Before starting Phase 0, please confirm or customize any of the following defaults:
1. **Brand & Cuisine:** Keep **`KAZAN` (Contemporary Asian Hearth — Fire, Steam & Cocktail Atelier)** matching the reference video's culinary energy, or adapt to another restaurant name/cuisine?
2. **Currency:** Keep **`₹` (INR)** as in the reference video, or switch to `$` / `€` / `£`?
3. **Visual Media:** Generate bespoke art-directed culinary & interior imagery locally using our built-in image generator *(recommended — cohesive obsidian/brass lighting and zero broken links)*, or use placeholder imagery?
