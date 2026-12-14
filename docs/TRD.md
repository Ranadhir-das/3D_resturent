# Technical Requirements Document (TRD)
## KAZAN — 3D Cinematic Restaurant Frontend Architecture

| Field | Value |
| :--- | :--- |
| **Workspace** | `E:\demo\resturent` |
| **Runtime Environment** | Node `v25.9.0`, npm `11.12.1` (verified locally) |
| **Architecture Style** | Single-Page Application (SPA) with Single-Context Shared WebGL2 Engine (`<View>` portals), Scrolltide Scroll Choreography, and API-Ready Client Repositories |
| **Target Baseline** | Modern Evergreen Browsers (Chrome/Edge 120+, Safari 17.4+, Firefox 125+) with graceful WebGL & CSS feature-detection fallbacks |

---

## 1. Technology Stack Selection

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Core Framework** | **React 19 + TypeScript 5.8** | Strict type safety across 3D scene props, menu schemas, and store state; seamless integration with R3F v9. |
| **Build Tool** | **Vite 6** | Sub-second HMR, ESM native dev server, granular Rollup manual chunk splitting (`three`, `r3f`, `gsap`, `lenis`, `ui`). |
| **Styling Engine** | **Tailwind CSS v4** | Zero-runtime CSS variables (`@theme`), fluid `clamp()` scales, native CSS nesting, and `color-mix(in oklab, ...)` surface derivation. |
| **3D / WebGL** | **Three.js + `@react-three/fiber` (v9) + `@react-three/drei`** | Declarative PBR scenes, custom GLSL `ShaderMaterial`, and **`<View>` scissor-rendering** to drive all 3D experiences from **one single WebGL2 context**. |
| **Scroll Choreography** | **Lenis + GSAP (`ScrollTrigger`) + Native CSS Scroll-Driven Animations** | Lenis provides Scrolltide-style weighted inertia synced into GSAP's ticker for pinned 3D camera scrubbing; native CSS `view-timeline` handles compositor-only DOM parallax/reveals where supported. |
| **UI Micro-Motion** | **Motion (`motion/react`)** | Spring physics for expandable Space Gallery strips, Table Ledger count animations, cocktail card tilt, and shared layout transitions. |
| **State Management** | **Zustand (`persist` middleware)** | Lightweight, selector-optimized global state bridging Hero spotlight → Table Builder → 3D Menu Book → Reservation Studio without triggering React tree re-renders inside Three.js `useFrame` loops (`useStore.getState()`). |
| **Icons** | **`lucide-react` + Custom Calligraphic SVGs** | Crisp minimalist 1.5px stroke iconography alongside bespoke KAZAN flame/seal vectors. |

---

## 2. System & Single-Canvas WebGL Architecture

To prevent GPU memory bloat and mobile WebGL context loss (browsers cap active contexts at 8–16, often lower on mobile Safari), KAZAN uses a **Unified Single-Context WebGL Canvas** anchored behind/over the viewport, projecting individual 3D scenes into DOM placeholder containers via `@react-three/drei`'s `<View>` scissor-clipping portal.

```mermaid
flowchart TB
  subgraph Browser["Browser Viewport (Lenis Smooth Scroll + GSAP Ticker)"]
    DOM["Semantic HTML5 Document Layer<br/>Header, Sections S1–S12, Native &lt;dialog&gt; &amp; [popover]"]
    TRACKS["DOM View Containers (ref + IntersectionObserver)<br/>Hero Turntable | Table Builder | 3D Book | Floorplan Modal | Shaders"]
    CANVAS["Single Fixed WebGL2 &lt;Canvas&gt;<br/>eventSource=rootRef | adaptive DPR | ACESFilmicToneMapping"]
  end

  subgraph Engine["Frontend Orchestration Layer"]
    SCROLL["Scroll Choreography Bus<br/>Lenis -> GSAP ScrollTrigger -> Ref Progress (0..1)"]
    STORE["Zustand Store (localStorage)<br/>Table Cart | Active Dish | Reservation Draft | Motion Pause | Graphics Tier"]
    REPO["API-Ready Service Layer (src/services/)<br/>MenuRepository | CocktailRepository | BookingRepository (Mock -> REST Phase 2)"]
  end

  TRACKS -->|"Scissor Rect + Visibility Gate"| CANVAS
  SCROLL -->|"Mutable Ref (Zero React Re-render)"| CANVAS
  SCROLL -->|"Native view-timeline / Fallbacks"| DOM
  STORE <-->|"Read/Write UI State"| DOM
  STORE -.->|"getState() inside useFrame"| CANVAS
  REPO --> STORE
```

### Key Architectural Rules
1. **Zero React State in `useFrame`:** Scroll progress (`heroProgressRef`, `cocktailVelocityRef`), pointer coordinates, and animation interpolation live in mutable refs (`useRef`) or transient Zustand subscriptions—never `setState` per frame.
2. **Visibility-Gated Rendering:** Each `<View>` container is observed via `IntersectionObserver` (`rootMargin: "200px"`). When off-screen, its Three.js scene pauses animation updates and skips draw calls.
3. **Graceful WebGL Fallback:** A `WebGLErrorBoundary` + capability detector (`supportsWebGL2()`) automatically switches any 3D view to high-resolution art-directed WebP/AVIF + CSS 3D fallback if WebGL is disabled or crashes.

---

## 3. Adaptive Graphics Tiering (`useGraphicsTier`)

On initialization, a lightweight client profiler evaluates hardware signals (`navigator.deviceMemory`, `navigator.hardwareConcurrency`, viewport width, GPU renderer string, and `prefers-reduced-motion`) to assign one of three runtime tiers:

| Tier | Target Device | DPR Cap | Particles / Steam | Shadows | Textures |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`high`** | Desktop & flagship tablets | `min(dpr, 2)` | Full GLSL steam + 180 embers | Soft `ContactShadows` + directional PCF | `1024px–2048px` WebP |
| **`medium`** | Standard laptops & modern phones | `min(dpr, 1.5)` | Simplified steam + 75 embers | Baked radial contact decals | `1024px` WebP |
| **`minimal`** | Low-end mobile or `prefers-reduced-motion: reduce` | `1` | Static subtle glow (no particles) | Baked contact decals | `512px–768px` WebP |

---

## 4. Three.js 3D Scene & GLSL Shader Specifications

### 4.1 Scene 1: Hearth Preloader (`PreloaderEmberScene`)
- **Geometry:** Instanced `PlaneGeometry` (75–180 particles depending on tier) rendered with additive blending.
- **GLSL Shader:** Vertex shader drives buoyant upward drift + horizontal curl turbulence (`sin(uTime * speed + aSeed)`); fragment shader computes soft radial ember cores transitioning from molten white-gold (`#FFF1C1`) → burnished saffron (`#E09132`) → cooling ember crimson (`#B83227`) → alpha `0`.
- **Lifecycle:** Unmounts completely after reveal (`<= 1.6s` or skip click) and disposes buffers/materials immediately.

### 4.2 Scene 2: Hero 3D Rotating Lazy Susan Turntable (`HeroTurntableScene`)
- **Meshes:**
  - **Turntable Base:** Custom `LatheGeometry` beveled circular walnut platter (radius `2.65`, thickness `0.18`), procedural wood-grain roughness/bump canvas texture, and an outer brushed-brass bevel trim (`metalness: 0.85, roughness: 0.28`).
  - **Engraved Rim Typography:** Transparent ring mesh hugging the upper rim carrying an offscreen high-DPI `CanvasTexture` curved text (`FIRE • STEAM • CRAFT • KAZAN • CONTEMPORARY HEARTH •`).
  - **6 Signature 3D Dish Bowls:** Each bowl is a sculpted `LatheGeometry` ceramic vessel (obsidian stoneware / celadon glaze variants) holding an inset circular high-resolution overhead dish photograph texture (`SRGBColorSpace`, crisp anisotropy `8`), resting on a subtle contact shadow disc.
  - **Volumetric Steam Wisps:** 3 crossed translucent vertical planes above the active dish running a custom simplex FBM noise GLSL fragment shader that drifts upward smoothly and fades cleanly at edges.
  - **Backdrop `AuroraEmberShader`:** Full-bleed background quad running a slow domain-warped noise mesh gradient whose primary/secondary RGB uniforms smoothly `lerp` toward the currently spotlighted dish's atmosphere colors.
- **Scroll Choreography (GSAP `ScrollTrigger` pinned wrapper `420vh` on desktop, swipe/tap-assisted `260vh` on mobile):**
  - `progress 0.00 → 0.14`: Camera transitions from overhead centered `(0, 6.2, 1.4)` looking at `(0, 0, 0)` to tilted hero angle `(0, 4.1, 3.6)`, shifting turntable group `x` from `0` → `+1.35` (desktop) or `y` down (mobile).
  - `progress 0.14 → 1.00`: Scrubs turntable Y-rotation across all 6 dish stops (`angle = -index * (2π / 6)`) with damped exponential smoothing (`damp(current, target, 6, dt)`), while pulsing a subtle brass halo ring beneath the active bowl.
- **3D-to-2D Projected Ingredient Callouts:**
  - 4 radial anchor vectors around the active dish are projected to viewport CSS coordinates via `vector.project(camera)` (or `@react-three/drei`'s `<Html>`), rendering crisp HTML/SVG hairline brass leader lines + ingredient thumbnails without WebGL text blur.

### 4.3 Scene 3: Interactive "Set Your Own Table" Configurator (`TableBuilderScene`)
- **Surface:** Overhead-angled (`62°`) circular honed-travertine & walnut-inlay dining table mesh with subtle ambient warm lighting and decorative brass chopsticks/tea vessels at periphery.
- **Deterministic Slot Layout Engine (`computeTableSlots(count)`):**
  - `1 dish`: center `(0, 0)`
  - `2 dishes`: balanced horizontal pair `(-0.95, 0)`, `(+0.95, 0)`
  - `3–6 dishes`: symmetric radial ring (`r = 1.25`) with subtle organic angular jitter (`±4°`)
  - `7–8 dishes`: inner focal dish + 6–7 outer ring dishes
- **Parabolic 3D Plate Drop Physics:**
  - When a user clicks `+` in the menu, the new 3D dish mesh spawns off-edge and flies to its target slot over `0.65s` along a cubic ease-out parabolic arc `y(t) = 4 * 1.4 * t * (1 - t)` with a dampened landing micro-bounce and subtle scale settle.
  - Removing a dish smoothly lifts and fades it out while remaining dishes gracefully glide to re-balance the table geometry!
- **Direct 3D Picking:** Raycasting on each plated bowl shows a glowing saffron rim ring on hover (`cursor: pointer`) and opens a quick dish popover (`-1`, `+1`, `Remove`, allergen notes) on click.

### 4.4 Scene 6: True 3D Page-Flipping Menu Book (`MenuBook3DScene`)
- **Geometry:** Hardcover front & back boards (`BoxGeometry` wrapped in embossed Obsidian leather & metallic gold-foil `KAZAN` texture) + **7 double-sided curved page meshes** (`PlaneGeometry(1.48, 2.05, 32, 8)`).
- **Custom Page-Curl Vertex Shader:**
  - Each page tracks an animated `uFlip` uniform (`0.0` resting right → `1.0` resting left).
  - Vertex displacement rotates around the spine pivot `x = 0`, adding an arch curvature along `uv.x`:
    `float curl = sin(uFlip * PI) * pow(uv.x, 1.35) * 0.28;`
    and micro-depth stacking (`zOffset = pageIndex * 0.008`) to eliminate z-fighting.
  - Fragment shader darkens vertices close to the spine (`smoothstep(0.0, 0.14, uv.x)`) to create realistic book-gutter ambient occlusion!
- **Crisp High-DPI Offscreen Page Textures:**
  - A dedicated `renderBookSpreadToCanvas(spreadData)` renderer draws each left/right spread onto an offscreen `1024×1400` Canvas2D using loaded `Cormorant Garamond`, `Plus Jakarta Sans`, and `JetBrains Mono` fonts, linen paper grain overlay, dish photography, red lacquer stamps, and pricing tables, uploading as `CanvasTexture` (anisotropy `8`).
- **Accessibility Mirror:** Alongside the 3D book, a clean **"Quick Menu / Text View"** button opens a semantic, searchable, screen-reader-friendly `<dialog>` containing the exact same menu items with instant `Add to My Table` buttons.

### 4.5 Scene 7: 3D Dining Room Floorplan Seat Picker (`Floorplan3DModal`)
- **Lifecycle:** Mounted lazily inside a native `<dialog>` only when the user clicks **`Explore Floorplan in 3D`** (zero initial page-load overhead!).
- **Scene:** Stylized dark obsidian architectural miniature of KAZAN's dining floor:
  - Glowing amber open Wok Hearth & Chef's Counter bar (`T1–T4`)
  - Main Dining circular booths (`M1–M6`)
  - Window Alcove tables (`W1–W3`)
  - Smoked-Jade Cocktail Lounge & Private Vault (`V1`)
- **Interactivity:** Clamped `OrbitControls` (no upside-down flipping), hover tooltip with capacity + ambiance tag, unavailable tables dimmed in charcoal, available tables softly outlined in warm brass, selected table illuminated in Burnished Saffron Gold and synced straight into the Reservation Form.

### 4.6 Shaders in Sections 8, 9, 11, and 12
- **Section 9 (Specials Radial Burst):** Lightweight 2D fragment shader generating subtle volumetric spinning golden light rays behind the spotlighted special (pausable).
- **Section 11 (Fire vs. Steam Split):** Dual-layered atmospheric overlay—left side subtle rising molten sparks; right side slow translucent jade steam drift—clipped accurately to the draggable split percentage `var(--split-pos)`.
- **Section 12 (Scrolltide *Drop a Line* Footer Shader):** Slow-breathing silk mesh gradient GLSL shader blending `#0B0A09`, `#1E463D`, and subtle `#E09132` warmth.

---

## 5. Modern Web Platform & Accessibility Engineering

Incorporating verified **Modern Web Guidance** standards directly into the architecture:

| Capability | Technical Implementation | Fallback / Safeguard |
| :--- | :--- | :--- |
| **Modal Dialogs** (3D Floorplan, Table Ledger Drawer, Mobile Nav, Plain Menu, Reservation Pass) | Native `<dialog>` opened via `.showModal()`, `closedby="any"` for light dismiss, `overscroll-behavior: contain` on both `dialog:modal` and `dialog::backdrop` (never locking `body` scroll with `overflow: hidden`), top-layer animations via `transition-behavior: allow-discrete`, `overlay`, and `@starting-style`. | Feature-detected `pointerdown`/`pointerup` bounds check when `!('closedBy' in HTMLDialogElement.prototype)` (Safari). |
| **Popovers & Flavor Cards** (Cocktail notes, 3D plate info) | Native `[popover]` attribute with light-dismiss and `:is(:popover-open, .\:popover-open)` styling. | Conditional dynamic `import('@oddbird/popover-polyfill')` ONLY when `!Object.hasOwn(HTMLElement.prototype, 'popover')`. |
| **CSS Scroll-Driven Animations** (Spaces parallax, reveal fades, shrinking header, scroll progress hairline) | `@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%))` using named `view-timeline`, `timeline-scope`, and compositor-only `transform`/`opacity`. | Progressive enhancement + lightweight `IntersectionObserver` reveal fallback for unsupported browsers; never uses `scroll-timeline-polyfill`. |
| **Reduced Motion & Pause Controls** | Base static visible states with animations opted in via `@media (prefers-reduced-motion: no-preference)` or slowed via `@media (prefers-reduced-motion: reduce)` (never `0.01ms` hacks). Global **Pause Motion** control in header + per-carousel/marquee pause buttons (WCAG 2.2.2). | When reduced motion or paused: WebGL shaders freeze smoothly on a curated keyframe, marquees stop cleanly, and 3D turntables snap gently via crossfade. |
| **Color & High Contrast** | Predefined WCAG 2.2 AA+ hex tokens; dynamic surface tints computed via `color-mix(in oklab, ...)` (avoiding `in oklch` neutral tint bugs); `@media (forced-colors: active)` explicit `1px solid CanvasText` borders & focus rings; never communicating spicy/veg/availability by color alone (icons + labels). | `color-scheme: dark` root declaration with local `color-scheme: light` on Travertine sections so native form controls & scrollbars match. |
| **Performance & Rendering Containment** | `fetchpriority="high"` + `<link rel="preload" as="image">` on Hero LCP fallback image; `loading="lazy"` + explicit `width`/`height` on below-the-fold media; `content-visibility: auto` + `contain-intrinsic-block-size` on heavy off-screen sections; `scheduler.yield()` helper for any deferred texture generation. | Preloads only 2 critical WOFF2 fonts (`Cormorant Garamond` display + `Plus Jakarta Sans` regular) with `crossorigin`. |

---

## 6. Data Contracts & API-Ready Client State

All data structures live in `src/types/restaurant.ts` and are fetched through async repository interfaces in `src/services/` (returning typed local fixtures in Phase 1, replaceable with `fetch()` calls in Phase 2):

```ts
export type DietaryTag = 'veg' | 'non-veg' | 'vegan' | 'gluten-free' | 'chef-signature';
export type MenuCategory = 'dim-sum' | 'small-plates' | 'wok' | 'roast' | 'noodles-rice' | 'desserts';

export interface IngredientCallout {
  id: string;
  name: string;
  note: string;
  angleDeg: number;     // Radial angle around dish in 3D space
  radiusOffset: number; // Projected leader distance
}

export interface Dish {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  tastingNotes: string[];      // e.g. ['Truffle', 'Silky', 'Umami']
  spiceLevel: 0 | 1 | 2 | 3;
  dietary: DietaryTag[];
  imageTop: string;            // Overhead circular plate texture for 3D bowls
  imageEditorial: string;      // Angled editorial photography
  bowlGlaze: 'obsidian' | 'celadon' | 'sandstone' | 'terracotta';
  atmosphereHex?: { bg: string; glow: string }; // For Hero spotlight dishes
  ingredients?: IngredientCallout[];
  featuredInHero?: boolean;
  heroOrder?: number;
}

export interface Cocktail {
  id: string;
  indexLabel: string;          // "01" .. "08"
  name: string;
  spirit: string;
  price: number;
  zeroProofAvailable: boolean;
  tagline: string;
  notes: string;
  image: string;
  flavorProfile: { smoky: number; citrus: number; botanical: number; spice: number }; // 0..100
}

export interface TableItem {
  dishId: string;
  quantity: number;
  slotIndex: number;           // Assigned visual slot on 3D table (0..7)
}

export interface ReservationDraft {
  dateISO: string;
  timeSlot: string;
  guests: number;
  zoneId: 'main-hearth' | 'chefs-counter' | 'jade-bar' | 'private-vault';
  selectedTableCode?: string;  // Chosen in 3D Floorplan modal (e.g. "M3")
  occasion?: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  dietaryNotes: string;
  attachTableSelection: boolean;
}
```

---

## 7. Project Folder Structure (`E:\demo\resturent`)

```text
E:\demo\resturent/
├── docs/
│   ├── PRD.md
│   ├── TRD.md
│   └── PLAN.md
├── public/
│   ├── assets/
│   │   ├── dishes/            # Art-directed overhead circular plates (WebP)
│   │   ├── cocktails/         # Chiaroscuro cocktail photography (WebP)
│   │   ├── spaces/            # Kitchen, Hearth, Bar, Cellar scenes (WebP)
│   │   └── book/              # Menu spread culinary imagery (WebP)
│   └── favicon.svg
├── src/
│   ├── config/
│   │   └── brand.ts           # Single-file rebrand config (Name, currency, hours, contact)
│   ├── data/
│   │   ├── dishes.ts          # 24+ curated menu items + 6 Hero signature dishes
│   │   ├── cocktails.ts       # 8 signature cocktails with flavor profiles
│   │   ├── feasts.ts          # 3 curated tasting bundles
│   │   ├── spaces.ts          # 5 dining spaces + 3D floorplan table coordinates
│   │   └── events.ts          # Weekly moods & chef specials
│   ├── services/
│   │   ├── menuService.ts     # Async mock repository (Phase 2 API drop-in)
│   │   └── bookingService.ts  # Slot availability simulator + .ics calendar generator
│   ├── store/
│   │   └── useRestaurantStore.ts  # Zustand store (Table Cart, Active Hero Dish, Booking, Motion)
│   ├── hooks/
│   │   ├── useGraphicsTier.ts
│   │   ├── useLenisGsap.ts
│   │   ├── useReducedMotion.ts
│   │   └── useViewVisibility.ts
│   ├── three/
│   │   ├── SharedCanvas.tsx           # Single WebGL2 Canvas + drei <View.Port />
│   │   ├── WebGLErrorBoundary.tsx
│   │   ├── shaders/
│   │   │   ├── auroraEmber.glsl.ts
│   │   │   ├── steamWisps.glsl.ts
│   │   │   ├── emberParticles.glsl.ts
│   │   │   ├── pageCurl.glsl.ts
│   │   │   ├── radialBurst.glsl.ts
│   │   │   └── footerSilk.glsl.ts
│   │   └── scenes/
│   │       ├── PreloaderEmberScene.tsx
│   │       ├── HeroTurntableScene.tsx
│   │       ├── TableBuilderScene.tsx
│   │       ├── MenuBook3DScene.tsx
│   │       ├── Floorplan3DScene.tsx
│   │       └── FooterMeshScene.tsx
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.tsx
│   │   │   ├── MobileNavDrawer.tsx
│   │   │   ├── TableLedgerDrawer.tsx
│   │   │   └── LiveTickerBar.tsx
│   │   ├── ui/
│   │   │   ├── NativeDialog.tsx       # Accessible <dialog> w/ closedby Safari fallback
│   │   │   ├── MagneticButton.tsx
│   │   │   └── DietaryBadge.tsx
│   │   └── sections/
│   │       ├── Preloader.tsx
│   │       ├── HeroTurntableSection.tsx
│   │       ├── SetYourTableSection.tsx
│   │       ├── KitchenAndFeastsSection.tsx
│   │       ├── SpacesGallerySection.tsx
│   │       ├── MenuBookSection.tsx
│   │       ├── ReservationSection.tsx
│   │       ├── CocktailBarSection.tsx
│   │       ├── ChefSpecialsSection.tsx
│   │       ├── NightMoodsSection.tsx
│   │       ├── FireVsSteamSection.tsx
│   │       └── FooterSection.tsx
│   ├── styles/
│   │   ├── tokens.css                 # Color, typography, spacing, motion custom properties
│   │   └── global.css                 # Scroll-driven animations, dialog rules, reduced-motion
│   ├── types/
│   │   └── restaurant.ts
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 8. Performance Budgets & Verification Targets

| Metric | Target | Enforcement Strategy |
| :--- | :--- | :--- |
| **LCP** | `<= 2.2s` | Preloaded hero poster fallback (`fetchpriority="high"`), non-blocking deferred 3D hydration, preconnected fonts. |
| **INP** | `<= 150ms` | Zero blocking React re-renders inside scroll/WebGL loops; `scheduler.yield()` for offscreen book texture painting. |
| **CLS** | `<= 0.05` | Explicit `width`/`height` & `aspect-ratio` on all images/cards, `contain-intrinsic-block-size` on offscreen sections, fixed navbar height. |
| **Frame Rate** | `60fps` desktop / `>= 30fps` mobile | Single WebGL context, offscreen `<View>` render culling, adaptive DPR, compositor-only CSS transforms. |
| **Initial JS Chunk (gzip)** | `<= 180KB` core + lazy `three-vendor` chunk | Vite manual chunk splitting (`react`, `three`, `gsap`, `motion`) + dynamic `import()` for 3D Floorplan modal & Menu Book textures. |
| **QA Verification** | Zero console/WebGL errors | Live visual & interactive verification on Desktop (`1440×900`) and Mobile (`390×844`) viewports via browser inspection, keyboard-only Tab walkthrough, and `tsc --noEmit` + `vite build`. |
