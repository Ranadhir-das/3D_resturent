<div align="center">

# 🔥 KAZAN — Fire, Steam & Contemporary Asian Hearth

**An immersive, responsive 3D cinematic restaurant showcase built with React 19, TypeScript, Three.js / React Three Fiber, and Tailwind CSS v4.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-scholarshipdekho.com%2Fkazan-8E2430?style=for-the-badge&logo=vercel&logoColor=FFD180)](https://scholarshipdekho.com/kazan/)
[![React 19](https://img.shields.io/badge/React-19-1B5E4B?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-R3F-D9821E?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

<h3>
  <a href="https://scholarshipdekho.com/kazan/">🌐 Explore Live Site</a>
  &nbsp;·&nbsp;
  <a href="#-visual-showcase">📸 Screenshots</a>
  &nbsp;·&nbsp;
  <a href="#-interactive-3d-highlights">✨ Features</a>
  &nbsp;·&nbsp;
  <a href="#-running-locally">🚀 Quick Start</a>
</h3>

<br />

<a href="https://scholarshipdekho.com/kazan/">
  <img src="docs/screenshots/hero-overview.jpg" alt="KAZAN 3D Rotating Lazy Susan Hero Overview" width="100%" />
</a>

</div>

---

## 🌐 Live Demo

> **Live Website:** **[https://scholarshipdekho.com/kazan/](https://scholarshipdekho.com/kazan/)**

Experience the full opening hearth splash screen, logo-to-navbar FLIP flight animation, interactive 3D Lazy Susan turntable, 3D dining table configurator, page-curling 3D menu book, 3D architectural seat selector, and live Fire vs. Steam kitchen showcase.

---

## 📸 Visual Showcase

### 1. 3D Rotating Lazy Susan & Dish Spotlight
Scroll-detented 3D hinoki-oak Lazy Susan with glowing concentric target rings, volumetric GLSL steam wisps, dynamic jewel-tone atmospheres, and curved-arc radial ingredient callouts. Clicking **+ Add to Table** launches a 3D parabolic dish flight straight onto your dining table below.

![KAZAN 3D Dish Spotlight with Radial Ingredient Callouts](docs/screenshots/hero-spotlight.jpg)

---

### 2. Interactive 3D "Set Your Own Table" Builder
Curate your meal in real time on a sunlit overhead 3D wooden dining table. Every added portion spawns its own sculpted ceramic bowl (up to 12 collision-free bowls with progressive scaling), synced to a live rolling bill, Veg-Only filter, and click-to-inspect bowl controls.

![KAZAN Interactive 3D Table Builder](docs/screenshots/set-your-table.jpg)

---

### 3. Spatial 3D Dining Room Floorplan & Seat Concierge
Orbit a sunlit architectural diorama of KAZAN's four sanctuaries (**Main Hearth**, **Chef's Counter**, **The Jade Bar**, and **Private Vault**), jump smoothly between camera presets (`3D View` / `Top Plan`), select your exact table code (`C1–C4`, `M1–M4`, `J1–J2`, `V1`), and export a booking pass (`.ics`).

![KAZAN 3D Architectural Dining Room Floorplan](docs/screenshots/floorplan-3d.jpg)

---

### 4. "Every Night Has a Mood" & Kinetic Marquees
An inset cherry-crimson showcase frame paired with a full-bleed edge-to-edge scrolling guest gallery, dead-centered condensed typography, and monumental alternating solid/outlined kinetic marquees.

![KAZAN Every Night Has a Mood Breakout Gallery](docs/screenshots/night-moods.jpg)

---

### 5. Interactive Fire vs. Steam Split-Screen Showcase
Compare KAZAN's **450°C Lychee-Wood Wok Hearth** (live looping 1080p WebM video) against **100°C Cedar Bamboo Steam** using a smooth pointer- and keyboard-accessible drag handle (`Fire` / `50-50` / `Steam` presets).

![KAZAN Interactive Fire vs Steam Comparison](docs/screenshots/fire-vs-steam.jpg)

---

### 6. Fully Responsive Mobile & Tablet Experience (`360px – 1920px+`)
Aspect-ratio-adaptive Three.js camera rigs automatically reposition the 3D Lazy Susan and scale the open 2-page 3D Menu Book so every interaction stays unclipped and effortless on mobile touchscreens.

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/mobile-hero.jpg" alt="Mobile Hero 3D Spotlight (390x844)" width="320" />
      <br />
      <sub><strong>Mobile Hero 3D Spotlight</strong> (12-o'clock active dish + touch swipe + ingredient pills)</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/mobile-menu-book.jpg" alt="Mobile Open 3D Menu Book (390x844)" width="320" />
      <br />
      <sub><strong>Mobile Open 3D Menu Book</strong> (Aspect-scaled 2-page vertex-curled spread)</sub>
    </td>
  </tr>
</table>

---

## ✨ Interactive 3D & UI Highlights

| Module | Key Capabilities |
| :--- | :--- |
| **Opening Hearth Splash & FLIP Flight** | Dark-ember WebGL rising sparks (`PreloaderEmberScene`), animated SVG flame burst, and subpixel-exact GPU FLIP flight docking directly into the Navbar brand emblem. |
| **3D Signature Lazy Susan Hero** | Detented S-curve scroll plateaus, aspect-adaptive mobile/tablet/laptop/desktop 3D camera rig, volumetric GLSL steam shader, and zero-overlap floating ruby-glass Navbar. |
| **3D "Set Your Own Table" Builder** | Multi-quantity physical bowl expansion (up to 12 plates), Hero-to-Table 3D parabolic flying dish overlay (`FlyingDishOverlay`), animated receipt totals, and instant feast presets. |
| **Live Kitchen Video & 8-Panel Spaces** | 1080p wok-fire video banner with overlapping curated feast cards, followed by an 8-panel spring accordion showcasing KAZAN's dining worlds. |
| **3D Page-Curling Menu Book** | Solid spine-hinged 3D hardcovers sandwiching 5 vertex-curled cotton paper leaves rendered with high-DPI `1024×1380` procedural menu spreads and searchable Quick Menu dialog. |
| **Reservation Studio & 3D Floorplan** | Interactive spatial seat picker (`Floorplan3DScene`, lazy-loaded chunk), date/time/occasion booking form, attached 3D table order, and `.ics` calendar download. |
| **The Jade Bar & Chef Specials** | Dual-layer counter-scrolling marquees, tilted infinite cocktail deck with flavor-profile inspection modal, and 3.2s spinning sunburst Chef Specials showcase. |
| **Accessibility & Performance** | WCAG 2.2 keyboard navigation, native `<dialog>` drawers/modals, global Motion Pause control, `prefers-reduced-motion` support, WebGL context-loss recovery, and off-screen `frameloop` pausing. |

---

## 🛠️ Tech Stack

- **Framework & Language:** React 19, TypeScript 5.8, Vite 6
- **3D & Shaders:** Three.js (`0.174`), React Three Fiber (`@react-three/fiber`), Drei (`@react-three/drei`), Custom GLSL vertex/fragment shaders (page curl, volumetric steam, ember sparks, silk mesh)
- **Styling & Motion:** Tailwind CSS v4, Lenis Smooth Scroll, GSAP, GPU-composited CSS keyframe choreography
- **State & Icons:** Zustand (with `localStorage` persistence), Lucide React

---

## 📁 Project Structure

```text
├── public/
│   ├── .htaccess                  # Hostinger Apache/LiteSpeed SPA, MIME & caching rules
│   ├── favicon.svg                # KAZAN Royal Claret & Saffron Gold emblem
│   └── assets/                    # Dish, cocktail, mood, space photography & kitchen WebM video
├── src/
│   ├── config/                    # Brand identity & subpath-safe assetUrl() resolver
│   ├── data/                      # Dishes, cocktails, feasts, dining spaces, floorplan & moods
│   ├── store/                     # Zustand store (table builder, flights, preloader, booking)
│   ├── components/
│   │   ├── layout/                # Floating Navbar, MobileNavDrawer, TableLedgerDrawer, LiveTickerBar
│   │   ├── sections/              # 12 narrative sections (Preloader through WebGL Silk Footer)
│   │   └── ui/                    # KazanBrandMark, FlyingDishOverlay, NativeDialog, DietaryBadge
│   └── three/
│       ├── scenes/                # HeroTurntable, TableBuilder, MenuBook3D, Floorplan3D, Embers, FooterMesh
│       ├── shaders/               # Custom GLSL (pageCurl, steamWisps, emberParticles, footerSilk)
│       └── utils/                 # Context-safe procedural textures, book spreads & table slots
├── docs/                          # PRD, TRD, Implementation Plan & README screenshots
└── HOSTINGER_DEPLOY.md            # Subdirectory deployment instructions
```

---

## 🚀 Running Locally

```bash
# 1. Clone the repository
git clone https://github.com/Ranadhir-das/3D_resturent.git
cd 3D_resturent

# 2. Install dependencies
npm install

# 3. Start the Vite dev server
npm run dev
```

Open **`http://localhost:5173`** in your browser.

### Production Build & Subdirectory Hosting

```bash
# Type-check and build relative subpath-ready bundle into dist/
npm run build

# Preview production bundle locally
npm run preview
```

The build uses `base: './'` and `assetUrl()`, so `dist/` deploys cleanly to root (`/`) or any subdirectory (e.g., `https://scholarshipdekho.com/kazan/`). See [HOSTINGER_DEPLOY.md](./HOSTINGER_DEPLOY.md) for step-by-step upload instructions.

---

## 📚 Additional Documentation

- [docs/PRD.md](./docs/PRD.md) — Product Requirements Document
- [docs/TRD.md](./docs/TRD.md) — Technical Requirements Document
- [docs/PLAN.md](./docs/PLAN.md) — Phased Implementation Plan
- [HOSTINGER_DEPLOY.md](./HOSTINGER_DEPLOY.md) — Hostinger Deployment Guide

---

<div align="center">

### Crafted by **[Ranadhir](https://github.com/Ranadhir-das)**

If you enjoyed this 3D experience, consider giving the repository a ⭐!

</div>
