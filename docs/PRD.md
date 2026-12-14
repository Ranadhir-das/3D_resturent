# Product Requirements Document (PRD)
## KAZAN — 3D Cinematic Restaurant Frontend Experience

| Field | Value |
| :--- | :--- |
| **Workspace** | `E:\demo\resturent` |
| **Phase Scope** | Phase 1 — Frontend Design, 3D WebGL Scenes & Interactive Mock State Only |
| **Design Benchmark** | Reference video (`THE WOK` desktop + mobile showcase) elevated with luxury art direction, real Three.js 3D scenes, and Scrolltide-grade cinematic scroll choreography |
| **Brand Concept (Tokenized)** | **KAZAN** — *Fire, Steam & Contemporary Asian Hearth* (fully rebrandable via a single config file) |
| **Target Platforms** | Desktop (`1440px+`, `1280px`), Tablet (`768px–1024px`), Mobile (`375px–430px`) |

---

## 1. Executive Summary & Product Vision

The goal of this project is to build a flagship, Awwwards-caliber **3D animated restaurant website** that captures every high-engagement interactive concept from the reference showcase—rotating turntable hero, visual drag/click table builder, 3D page-flipping menu book, reservation studio, cocktail deck, and Fire-vs-Steam split showcase—while dramatically elevating the **color palette, visual sophistication, real-time 3D WebGL depth, typography, and scroll physics**.

### 1.1 Reference Video Audit & Design Elevation

Analyzing the 60-second reference showcase (`THE WOK`) reveals a strong interactive feature set alongside clear opportunities for visual and technical elevation:

| Dimension | Reference Video Baseline | KAZAN Elevated Standard |
| :--- | :--- | :--- |
| **Color Palette** | Loud flat crimson (`#7A1320`), harsh red ticker bars (`#D92027`), and flat cream (`#F4EDE2`) | **Obsidian Lacquer (`#0B0A09`)**, **Smoked Jade (`#193831`)**, **Burnished Saffron Gold (`#D9822B`)**, **Spiced Vermilion (`#B83227`, restrained accent)**, and **Warm Travertine Stone (`#F3ECE1`)** editorial contrast breaks |
| **3D Depth** | Primarily 2D cutouts rotated with CSS transforms | **True Three.js / WebGL scenes**: PBR walnut-and-brass 3D Lazy Susan turntable, vertex-deformed 3D page-turning menu book, parabolic 3D plate placement on the dining table, procedural GLSL steam & ember shaders, and an interactive 3D dining room seat picker |
| **Scroll Choreography** | Standard section scrolling with animated overlays | **Scrolltide-inspired cinematic motion**: Lenis inertia smoothing, scroll-scrubbed 3D camera angles, dynamic GLSL atmosphere crossfades per dish, velocity-reactive 3D cocktail deck, and native CSS Scroll-Driven parallax |
| **Typography & Rhythm** | High-volume compressed uppercase headlines back-to-back | Editorial Michelin-star pairing: **Cormorant Garamond** (expressive luxury serif & italics), **Plus Jakarta Sans** (clean architectural UI), and **JetBrains Mono** (tabular prices, indices `01/06`, reservation times) |
| **Accessibility & Polish** | Visual showcase without pause controls or reduced-motion fallbacks | Full WCAG 2.2 AA contrast, visible Pause/Play controls for continuous motion, `@media (prefers-reduced-motion)` compliance, keyboard-navigable 3D fallbacks, and native `<dialog>` modals |

---

## 2. Target Audience & User Personas

1. **The Experiential Diner (Primary — Mobile & Desktop):** Discovers the restaurant via Instagram/Google, expects immediate sensory appetite appeal, explores signature dishes, inspects the cocktail bar, and books a table in under 60 seconds.
2. **The Group / Celebration Planner (Desktop Heavy):** Uses the interactive **"Set Your Own Table"** visual configurator and Tasting Feast bundles to plan a dinner for 4–8 guests, previewing dishes visually before reserving a private table.
3. **The Design-Conscious Food Critic / Stakeholder:** Evaluates craft, brand prestige, and ambiance through micro-interactions, lighting, typography, and smooth 60fps 3D polish.

---

## 3. Elevated Brand Identity & Visual Design System

> [!NOTE]
> All brand strings, menu items, currency symbols (`₹` default, matching reference; switchable to `$` / `€`), and color tokens are centralized in `src/config/brand.ts` and `src/styles/tokens.css` for effortless rebranding.

### 3.1 Color Palette & Accessibility Tokens

| Token | Name | Hex | Role | Contrast Pairing |
| :--- | :--- | :--- | :--- | :--- |
| `--bg-obsidian` | Obsidian Lacquer | `#0B0A09` | Primary nocturnal canvas | With `#F5EFE6` → **17.4:1** (AAA) |
| `--bg-slate` | Charred Slate | `#151311` | Elevated dark cards, reservation panel | With `#F5EFE6` → **15.8:1** (AAA) |
| `--bg-travertine` | Warm Limestone | `#F3ECE1` | Editorial daylight sections (Table Builder, Menu Book backdrop) | With `#1A1614` → **14.9:1** (AAA) |
| `--bg-sandstone` | Honed Sandstone | `#E6DCCB` | Subtle secondary light panels & dividers | With `#1A1614` → **12.6:1** (AAA) |
| `--accent-saffron` | Burnished Saffron Gold | `#E09132` | Primary CTAs, active rings, brass highlights, focus accents | On `#0B0A09` → **7.8:1** (AAA); dark `#0B0A09` text on `#E09132` → **7.8:1** |
| `--accent-jade` | Smoked Imperial Jade | `#1E463D` | Signature lounge identity, Steam pillar, secondary luxury panels | With `#F5EFE6` → **9.9:1** (AAA) |
| `--accent-jade-glow` | Celadon Mist | `#4D9E89` | Steam accents, vegetarian indicators, hover glows | On `#0B0A09` → **6.4:1** (AA+) |
| `--accent-vermilion` | Chili Lacquer | `#C43E2F` | Surgical accent: heat level indicators, seal stamps, live badges | With `#FFF9F5` → **5.1:1** (AA) |
| `--ink-ivory` | Warm Ivory | `#F5EFE6` | Primary text on dark surfaces | — |
| `--ink-muted` | Ash Bronze | `#B2A89C` | Secondary copy & metadata on dark surfaces | On `#0B0A09` → **8.3:1** (AAA) |
| `--ink-espresso` | Deep Espresso | `#1A1614` | Primary text on light Travertine surfaces | — |

### 3.2 Dynamic Hero Dish Atmospheres (GLSL Crossfade)

As the user scrolls or selects signature dishes on the 3D Hero Turntable, a soft WebGL ambient mesh gradient behind the turntable smoothly crossfades:
1. **Black Truffle Xiao Long Bao** — Obsidian `#0B0A09` + Truffle Gold halo `#C99B52`
2. **Sichuan Red Oil Wontons** — Smoked Garnet `#1E0B0D` + Chili Lacquer halo `#C43E2F`
3. **Charred Yuzu Kung Pao Prawns** — Roasted Umber `#1A100A` + Saffron Amber halo `#E09132`
4. **Jade Lobster Har Gow** — Deep Smoked Jade `#0C1D19` + Celadon glow `#4D9E89`
5. **Lychee-Wood Peking Duck** — Mahogany Lacquer `#1D0E0B` + Burnished Copper `#C86D41`
6. **Wok-Seared Black Pepper Wagyu** — Volcanic Slate `#0D0E12` + Molten Gold `#E2A24B`

### 3.3 Typography System

| Role | Font Family | Weights / Style | Scale (Fluid `clamp`) |
| :--- | :--- | :--- | :--- |
| **Display & Editorial Serif** | `Cormorant Garamond` | 500, 600, 700 + Italic | `clamp(2.75rem, 6vw, 6.25rem)` — tight `-0.025em` tracking |
| **UI & Editorial Sans** | `Plus Jakarta Sans` | 400, 500, 600, 700 | Body `clamp(0.95rem, 1.05vw, 1.0625rem)`, line-height `1.6` |
| **Technical / Tabular Mono** | `JetBrains Mono` | 400, 500 | `0.75rem – 0.875rem`, `font-variant-numeric: tabular-nums` for prices, `01/06` dish counters, times |

---

## 4. Functional Requirements — Section-by-Section Specification

### Section 0: Global Chrome & Navigation
- **Sticky Adaptive Header:** Transitions from transparent glass over the Hero to compact frosted obsidian (`backdrop-filter: blur(16px)`) with a thin brass bottom hairline on scroll.
  - Left: `KAZAN` sculptural logomark + flame glyph.
  - Center (Desktop): `Signatures`, `Set Table`, `The Book`, `Jade Bar`, `Reserve`.
  - Right: Interactive **My Table Pill** (shows live dish count + animated subtotal; opens Table Ledger drawer) and **`Reserve` primary pill CTA** + compact **Motion Pause/Resume** accessibility toggle.
  - Mobile (`< 1024px`): Compact header + accessible full-screen/slide-out Navigation Drawer (`<dialog>`).
- **Persistent Ambient Bottom Ticker (Optional dismiss/pause):** Slim obsidian-and-brass status ribbon displaying live kitchen state (`OPEN TODAY 12:00 – 23:30 • WOOD-FIRE WOK STATION LIVE • PRIVATE CELLAR AVAILABLE`) with an accessible Pause button.

### Section 1: Cinematic 3D Preloader ("Igniting the Hearth")
- **Behavior:** Plays once per session (`sessionStorage` gated, <= 1.6s auto-advance + immediate "Skip" focusable action).
- **Visual:** Dark obsidian void with custom Three.js rising molten ember particles, calligraphic animated `KAZAN` emblem drawing itself with a warm flame glow, and monospace status (`IGNITING THE HEARTH... 0% → 100%`).
- **Transition:** Smooth vertical curtain / iris dissolve revealing the 3D Hero Turntable seamlessly already rendered beneath (zero white flash).

### Section 2: Hero — 3D Scroll-Scrubbed Rotating Lazy Susan Turntable
- **Visual & 3D Scene:**
  - Real Three.js 3D beveled Walnut & Brushed-Brass Lazy Susan turntable with subtle engraved brass rim script (`FIRE • STEAM • CRAFT • KAZAN`), PBR wood grain, and **6 elevated 3D stoneware/ceramic bowls** arranged around the perimeter.
  - Subtle volumetric GLSL rising steam wisps hovering over the currently spotlighted dish.
  - Mouse/touch pointer subtle camera parallax and specular rim reflection.
- **Scroll Choreography (Scrolltide-Inspired Pinning):**
  - **Beat 0 (`0% – 15%` scroll):** Centered overhead showcase with full turntable visible, floating editorial hero headline (*"Where Fire Meets Silk."*), subcopy, and scroll cue.
  - **Beat 1–6 (`15% – 100%` scroll, or direct click/prev/next):** Turntable smoothly scales up, tilts from overhead (`78°`) to a dramatic `50°` angle, and glides right (desktop) / lower half (mobile), rotating each of the 6 signature dishes into the spotlight!
- **Spotlight HUD & Floating Ingredient Pins:**
  - Left editorial panel (desktop) / Top panel (mobile): Dish counter (`01 / 06`), sculptural Serif Dish Title, tasting profile tags (e.g., *Truffle • Silky • Umami*), concise description, dietary/heat badge, tabular price (`₹680`), **`Add to My Table`** CTA (directly populates Section 3!), and **`View in Book`** link.
  - **4 Animated Radial Ingredient Callout Pins** anchored to 3D screen-projected coordinates around the spotlighted dish, connected by crisp thin brass leader lines with circular ingredient vignettes.
- **Controls:** Scroll-driven, clickable dish dots/arrows, direct click on any 3D bowl on the turntable to rotate directly to it, and full keyboard Left/Right navigation.

### Section 3: "Set Your Own Table" — 3D Visual Table Configurator
- **Surface Contrast:** Transitions cleanly from Obsidian Hero to tactile **Warm Travertine Stone (`#F3ECE1`)**.
- **Layout:** 3-column asymmetric desktop studio (Left `42%`: 3D Interactive Dining Table Canvas; Center `36%`: Categorized Menu Selector; Right `22%`: Live "Your Table" Order Ledger). On mobile: Sticky compact 3D table preview at top (`38vh`), scrollable category menu tabs below, and floating sticky bottom summary bar expanding into a drawer.
- **3D Table Interactions:**
  - Overhead-tilted Three.js round travertine/walnut dining table with subtle ambient brass centerpiece and chopsticks/tea accents.
  - Clicking **`+`** on any dish triggers a **parabolic 3D drop animation**: a textured 3D ceramic plate/bowl flies smoothly into the next balanced radial slot around the table (supporting up to 8 visible plated dishes simultaneously, with stack badges for quantities > 1).
  - Clicking any plate directly on the 3D table highlights its row in the menu and lets the user adjust quantity or inspect allergens.
  - Interactive category tabs (`Dim Sum`, `Small Plates`, `From The Wok`, `Roast`, `Noodles & Rice`, `Desserts`) + quick dietary filter chips (`All`, `Veg`, `Spicy`, `Chef's Pick`).
- **Live Tasting Ledger ("Your Table"):**
  - Itemized list with `+ / -` quantity steppers, recommended guest count calculation (e.g., *"Ideal for 3–4 Guests"*), animated rolling subtotal, `"Clear Table"` confirmation, and **`Attach Selection to Reservation`** CTA (pre-fills the Section 7 booking form with the chosen table menu!).
- **Quick Cravings Strip:** Below the table studio, a tactile horizontal icon rail of signature dish cutouts (`Dim Sum`, `Wok Hei`, `Roast`, `Hand-Pulled`, `Cocktails`, `Desserts`) that deep-links to sections or filters the builder.

### Section 4: Kitchen Philosophy & Curated Tasting Feasts
- **Cinematic Kitchen Banner:** Full-bleed dark editorial card (*"Clean Flavours. Fierce Fire. Honest Craft."*) with layered Scrolltide depth parallax, ambient animated hearth glow shader, and `Explore The Book` CTA.
- **Signature Feast Bundles (3–4 Cards):** Curated dining packages (`Dim Sum Atelier Box`, `Imperial Lychee-Wood Duck Feast`, `Chef's 7-Course Wok Tasting`) featuring moody imagery, guest count, pricing, and **`Load Feast onto Table`** button (instantly populates Section 3's 3D table with that bundle's dishes!).

### Section 5: "Dining at KAZAN" — Expandable Spaces Gallery
- **Desktop:** 5 tall vertical architectural strips side-by-side (`01 The Hearth`, `02 Dim Sum Lab`, `03 The Jade Bar`, `04 The Long Table`, `05 Private Cellar`). Hovering or focusing any strip smoothly expands it via spring physics (`flex-grow` / GPU clip-path transitions) while dimming inactive strips, revealing atmospheric lighting details, seating capacity, and a quick `"Book This Space"` link.
- **Mobile:** Smooth horizontal snap-scroll editorial cards with native CSS scroll-driven scale/opacity focus effects.

### Section 6: "Open the Book" — Interactive 3D Page-Flipping Menu Book
- **Centerpiece Experience:** Centered over subtle oversized architectural watermark typography on Warm Travertine stone.
- **True 3D Page-Turn Geometry (Three.js):**
  - Leather-bound Obsidian & Gold-Foil hard cover (`KAZAN — THE MENU`) resting at a natural reading angle with realistic directional shadows.
  - Clicking the right/left page edge, dragging horizontally, or clicking chapter tabs smoothly **bends and flips a subdivided 3D page mesh** with real curvature along the spine and dynamic shadow casting across the opposing page!
  - **6 Complete Interactive Spreads:**
    1. Cover → Spread 1: *Philosophy & Hand-Folded Dim Sum*
    2. Spread 2: *Wok Flame Photography & From The Wok*
    3. Spread 3: *Wood-Fire Craft & Imperial Roasts*
    4. Spread 4: *Artisanal Noodles & Claypot Rice*
    5. Spread 5: *The Jade Bar & Rare Single-Origin Teas*
    6. Spread 6: *Chef's Tasting Menu & Red Lacquer Seal*
  - Interactive chapter pill bar below (`Cover`, `Dim Sum`, `Wok`, `Roast`, `Noodles`, `Bar & Tea`, `Tasting`) + `"Add Item to Table"` direct action on menu items + **"Accessible Plain Menu View"** toggle opening a fast searchable text menu modal for instant mobile scanning and screen readers.

### Section 7: "Reserve Your Table" — Booking Studio & 3D Floorplan Picker
- **Split Editorial Layout:**
  - Left: Dynamic atmospheric photography matching the selected dining zone (`Main Hearth`, `Chef's Counter`, `The Jade Bar`, `Private Vault`) with ambiance notes & dress code.
  - Right: Sleek obsidian glass booking console:
    - Interactive 7-day date pill strip (`Today`, `Tomorrow`, + calendar date picker)
    - Zone selector cards with capacity tags
    - Guest count stepper (`1 – 12 Guests`)
    - Time slot pill grid with realistic mock availability states (`Available`, `Last Table`, `Waitlist`)
    - Special occasion chips (`Birthday`, `Anniversary`, `Business`, `Chef's Counter`) + attached "My Table" pre-order preview badge if items were chosen in Section 3
    - **`Explore Floorplan in 3D`** button → opens a native `<dialog>` hosting a stylized **Three.js 3D Dining Room Table Picker** where users can orbit/pan the glowing architectural floorplan, hover tables to see capacity & view notes (*"Near Open Wok Flame"*, *"Window Alcove"*), and click a table to reserve it!
    - **`Confirm Reservation`** → validates client-side form and displays a refined digital **Gold-Foil Reservation Pass** (mock confirmation code `#KZN-8492`, summary, and real `.ics` Calendar File download!).

### Section 8: "The Jade Bar" — Kinetic Headline & 3D Tilted Cocktail Deck
- **Angled Editorial Ribbon:** Thin smoked-jade and saffron marquee ticker separating Reservations from the Cocktail Bar.
- **Kinetic Cycling Headline:** Oversized serif/sans display title whose lead adjective dynamically shifts on scroll/drag progress (`SERIOUSLY` / `DANGEROUSLY` / `POETICALLY` / `UNFORGETTABLY` **CRAFTED.**).
- **3D Velocity-Tilted Horizontal Card Deck:**
  - 8 numbered signature cocktails (`01 SICHUAN YUZU RITA`, `02 SMOKED JADE SOUR`, `03 JASMINE NEGRONI`, `04 TOASTED OOLONG OLD FASHIONED`, `05 LYCHEE SAFFRON SPRITZ`, `06 BLACK SESAME ESPRESSO`, `07 GOLDEN HINOKI COUPE`, `08 CHAMPAGNE EMBER`).
  - Cards react to horizontal drag/scroll velocity with subtle 3D Y-axis skew/tilt and iridescent glass highlight shimmer on hover.
  - Clicking any card opens a clean tasting profile popover (Spirit base, Flavor radar bars: *Smoky / Citrus / Botanical / Spice*, Zero-Proof option toggle, and `Add to My Table`).

### Section 9: "Tonight's Chef Specials" — Radial Spotlight Banner
- Full-width obsidian & burnished-gold banner with a subtle WebGL volumetric radial light burst behind an interactive rotating hero plate showcase (`Tonight's SPECIAL`, `Hand-Folded TRUFFLE DIM SUM`, `Carved Tableside LYCHEE DUCK`).
- Includes prev/next arrows, dish indicator bar, and explicit Pause/Play auto-advance toggle.

### Section 10: "Every Night Has a Mood" — Weekly Rhythm & Kinetic Marquee
- Horizontal interactive nightlife & dining calendar (`TUE: Vinyl & Dim Sum`, `WED: Oolong & Whisky`, `THU: Sunset Spritz Sessions`, `FRI–SAT: Late-Night Wok Club`, `SUN: Slow Tea & Roast Brunch`).
- Followed by a refined dual-track opposing outline/solid kinetic typographic ribbon (`FIRE • STEAM • WOK HEI • HAND-FOLDED • CRAFTED TO ORDER`), smoothly pausable.

### Section 11: "Two Elements, One Kitchen" — Interactive FIRE vs. STEAM Split Comparison
- Full-bleed split-screen canvas comparing the two pillars of KAZAN:
  - **Left (`FIRE`):** Molten amber wok flame imagery + subtle live WebGL ember shimmer + high-heat culinary story.
  - **Right (`STEAM`):** Smoked jade bamboo steamer artistry + subtle live WebGL mist veil + delicate craft story.
- Interactive central brushed-brass drag handle (`FIRE ⇄ STEAM`) supporting mouse drag, touch drag, and full keyboard accessibility (`role="slider"`, `ArrowLeft`/`ArrowRight`, `Home`/`End`), plus a floating top header pill with a direct `Reserve a Seat` CTA.

### Section 12: Cinematic WebGL Footer ("Let's Raise a Glass Together")
- Subtle Scrolltide-inspired slow-flowing **WebGL Mesh-Gradient Shader** backdrop blending Obsidian, Smoked Jade, and subtle Saffron glow.
- Oversized serif invitation (*"Let's Raise a Glass Together."*), `KAZAN` brass seal emblem, structured navigation columns (`Explore`, `Reservations`, `Hours & Location`, `Private Events`), client-side validated **Chef's Table Dispatch (VIP Newsletter)** input with tactile confirmation state, and social links.

---

## 5. Non-Functional Requirements & Quality Bar

| Category | Requirement |
| :--- | :--- |
| **Visual Fidelity** | Bespoke, art-directed cohesive culinary imagery & PBR materials—zero broken links, zero mismatched stock watermarks, zero harsh flat-color clashing. |
| **Frame Rate** | Sustained **60fps** on modern desktop GPUs and **>= 30–60fps** adaptive tiering on mobile devices via dynamic DPR capping & visibility-gated WebGL rendering. |
| **Responsiveness** | First-class layouts for Desktop (`1440px`, `1280px`), Tablet (`768px`), and Mobile (`390px`) — zero horizontal overflow, >= `44×44px` coarse touch targets. |
| **Accessibility** | WCAG 2.2 AA contrast ratios, semantic landmarks, native `<dialog>` / `popover` overlays, keyboard navigation for every 3D & interactive widget, visible Pause/Play controls on continuous motion, and graceful `@media (prefers-reduced-motion: reduce)` mode. |
| **Frontend-Only Scope** | All data (menu, cocktails, spaces, availability slots, table state) powered by strongly-typed mock repositories & `localStorage` persistence—cleanly decoupled via service interfaces so a real REST/GraphQL backend plugs in later with zero UI rewrites. |

---

## 6. Out of Scope (Phase 1 — Frontend Only)

- Real payment gateway integration (Stripe/Razorpay)
- Live backend database, POS/kitchen ticket routing, or SMS/email notification delivery
- User authentication / loyalty account backend
- CMS admin dashboard

*(All frontend state interfaces will be architected cleanly to connect to these backend services in Phase 2.)*
