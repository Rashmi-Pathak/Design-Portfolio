# Interactive 3D Textile Design Exhibition Portfolio

<div align="center">

**Surabhi Chaudhary — Textile Designer (NIFT Daman)**

*An immersive, spatial WebGL & editorial React portfolio built around an infinite 3D sawtooth museum hallway, eight custom exhibition rooms, a full-viewport SVG/CSS architectural floor plan, and scroll-driven textile showcases.*

[![React](https://img.shields.io/badge/React-19-20232a?style=for-the-badge&logo=react&logoColor=61dafb)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.182-000000?style=for-the-badge&logo=threedotjs)](https://threejs.org/)
[![React Three Fiber](https://img.shields.io/badge/R3F-9.4-4b32c3?style=for-the-badge&logo=react)](https://docs.pmnd.rs/react-three-fiber)
[![GSAP](https://img.shields.io/badge/GSAP-3.14-88ce02?style=for-the-badge&logo=greensock)](https://gsap.com/)
[![Vite](https://img.shields.io/badge/Vite-7.3-646cff?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Vercel](https://img.shields.io/badge/Vercel-Ready-000000?style=for-the-badge&logo=vercel)](https://vercel.com/)

</div>

---

## Table of Contents

1. [System Architecture Overview](#1-system-architecture-overview)
2. [3D World Coordinate System & Spatial Alignment](#2-3d-world-coordinate-system--spatial-alignment)
3. [Infinite Sawtooth Corridor & Door Geometry](#3-infinite-sawtooth-corridor--door-geometry)
4. [Camera Physics, Auto-Glance & Smooth Exit Blending](#4-camera-physics-auto-glance--smooth-exit-blending)
5. [Room Lifecycle, Shader Warm-Up & GPU Pause Bridge](#5-room-lifecycle-shader-warm-up--gpu-pause-bridge)
6. [The Eight Exhibition Rooms & Interactive Tech](#6-the-eight-exhibition-rooms--interactive-tech)
7. [Architectural Atelier Map & Paper Teleportation](#7-architectural-atelier-map--paper-teleportation)
8. [Performance Engineering & Asset Pipeline](#8-performance-engineering--asset-pipeline)
9. [Project Structure](#9-project-structure)
10. [Local Development & Vercel Deployment](#10-local-development--vercel-deployment)

---

## 1. System Architecture Overview

The application is a hybrid **WebGL 3D spatial engine + full-viewport DOM exhibition platform** orchestrated by a central `SceneContext` and `SiteConfigContext`.

```mermaid
flowchart TD
    App["App.jsx (Root + PerformanceProvider + SiteConfigProvider)"] --> Canvas["R3F Canvas (WebGL Corridor & 3D Rooms)"]
    App --> DOM["DOM Overlays (Exhibition Pages, HUD, Map)"]

    Canvas --> Warmup["RoomWarmup (Mounts rooms at y = -500, gl.compileAsync)"]
    Canvas --> Entrance["EntranceDoors (Z = 22) + SignSystem + EmptyCorridor"]
    Canvas --> Manager["InfiniteCorridorManager (Active segments window)"]
    Canvas --> Teleport["TeleportRoom (Direct mount during map jumps)"]

    Manager --> Seg["CorridorSegment (118 units/segment)"]
    Seg --> Walls["CorridorWalls (Sawtooth angled geometry)"]
    Seg --> Doors["8x DoorSection (Bodoni plaques + RoomInterior)"]
    Seg --> Decor["CorridorDecorations (Sofas, Lamps, Frames, Plants)"]
    Seg --> EndDoors["SegmentDoors (Auto-opening double doors)"]

    DOM --> Nav["NavigationUI + AtelierMapOverlay (SVG/CSS Floor Plan)"]
    DOM --> Paper["PaperTransition (Torn-paper wipe between rooms)"]
    DOM --> Rooms["Room Overlays (Lullaby, Desi Dreamscape, Neela Circus, Gulabi Sheher, La Dolce Vita, Contact, CreativeSkyHUD)"]
```

### Core Contexts & Bridges
- **`SceneContext`** (`src/context/SceneContext.jsx`): Tracks `hasEntered`, `currentRoom`, `exitRequested`, `isTeleporting`, `teleportPhase` (`'closing' | 'teleporting' | 'opening' | null`), and `pendingDoorClick`.
- **`SiteConfigContext`** (`src/context/SiteConfigContext.jsx` + `src/site.config.js`): Single source of truth for corridor dimensions, textures, room sequence, plaque typography settings, metadata, and contact links. Supports live dev overrides via `public/site.content.dev.json`.
- **`useDocumentMeta`** (`src/hooks/useDocumentMeta.js`): Synchronizes `document.title`, `<meta name="description">`, Open Graph tags, `<link rel="canonical">`, and HTML5 History API (`pushState`/`replaceState`/`popstate`) with `currentRoom`.
- **`PerformanceContext`** (`src/context/PerformanceContext.jsx`): Evaluates device tier (`navigator.deviceMemory`, `navigator.hardwareConcurrency`, viewport width, and R3F `<PerformanceMonitor>` decline callbacks) to dynamically scale `dpr`, `antialias`, `shadows`, and texture preload lists.

---

## 2. 3D World Coordinate System & Spatial Alignment

All 3D geometry in the hallway uses **Three.js right-handed world units** (approximately `1 unit ≈ 1 meter`), oriented along the `-Z` travel axis:

| Zone / Element | World Position / Bounds | Notes |
| --- | --- | --- |
| **Initial Camera** | `[0, 0.2, 28]` | Looks down `-Z` (`fov: 60` desktop, `68`/`74` on narrow mobile) |
| **Entrance Double Doors** | `Z = 22` (`ENTRANCE_DOORS_Z`) | Clicking swings doors open and animates camera to `Z = 8` |
| **Corridor Segment 0 Start** | `Z = 10` (`SEGMENT_START_Z`) | `zOffset = 10 - (segmentIndex * 118)` |
| **Avatar & Hero Text** | `zOffset - 2` (`Z ≈ 8` in Seg 0) | Positioned directly behind the entrance doors |
| **Corridor Dimensions** | Width `7.0` (`±3.5`), Height `3.5` | Floor at `Y = -1.75`, Ceiling at `Y = +1.75` |
| **Corridor Segment Length** | `118` units | Houses all 8 doors + spacing + end doors |
| **Segment End Doors** | `zOffset - 113` (`zOffset - SEGMENT_LENGTH + 5`) | Auto-opens when `abs(camera.z - doorZ) < 12` & `abs(camera.x) < 0.8` |
| **Room Warmup Stage** | `[±20, -500, -floor(i/2) * 50]` | Off-screen `y = -500` during preloader for shader compilation |

---

## 3. Infinite Sawtooth Corridor & Door Geometry

Unlike a flat hallway where doors sit flush on parallel walls (making signs unreadable from down the corridor), `CorridorSegment.jsx` and `CorridorWalls.jsx` implement a **sawtooth angled wall architecture**:

### Sawtooth Wall & Door Math
```text
WALL_X_OUTER = 3.5     (outer corridor wall plane)
WALL_X_INNER = 1.7     (inner sawtooth jut-in)
DOOR_Z_SPAN  = 4.0     (Z depth of each angled door bay)

WALL_ANGLE = atan2(WALL_X_OUTER - WALL_X_INNER, DOOR_Z_SPAN) ≈ 24.23°
xBase      = (WALL_X_OUTER + WALL_X_INNER) / 2 = 2.6
xPos       = side === 'left' ? -2.6 : +2.6
rotationY  = (side === 'left' ? +π/2 - WALL_ANGLE : -π/2 + WALL_ANGLE)
```

Because each door bay angles **24.23° toward `+Z`**, the approaching visitor sees every door face and walnut nameplate head-on while scrolling forward. Furthermore, `DoorWallSegment` in `CorridorWalls.jsx` dynamically tilts adjacent angled wall panels (`BASE_TILT = 0.02` → `MAX_TILT = 0.20`) as the camera approaches within `12` units.

### Exact 8-Door Sequence (Per 118-Unit Segment)

| # | Door Label | Route | Room ID | Side | `relativeZ` | Plaque Layout & Size (`Bodoni-CondensedBold.ttf`) |
| --- | --- | --- | --- | --- | --- | --- |
| **01** | `LULLABY` | `/lullaby` | `lullaby` | Left | `-14` | Single line (`0.21`) |
| **02** | `DESI DREAMSCAPE` | `/desi-dreamscape` | `desi-dreamscape` | Right | `-26` | Two lines (`0.135`) |
| **03** | `NEELA CIRCUS` | `/neela-circus` | `archive` | Left | `-40` | Two lines (`0.155`) |
| **04** | `GULABI SHEHER` | `/gulabi-sheher` | `gulabi-sheher` | Right | `-52` | Two lines (`0.155`) |
| **05** | `LA DOLCE VITA` | `/la-dolce-vita` | `la-dolce-vita` | Left | `-66` | Two lines: `LA DOLCE / VITA` (`0.148`) |
| **06** | `BEYOND RED` | `/beyond-red` | `beyond-red` | Right | `-78` | Two lines (`0.155`) |
| **07** | `THE DESIGNER` | `/about` | `about` | Left | `-92` | Two lines (`0.148`) |
| **08** | `GET IN TOUCH` | `/contact` | `contact` | Right | `-104` | Two lines: `GET IN / TOUCH` (`0.155`) |

- Every plaque uses `/fonts/Bodoni-CondensedBold.ttf` in off-white (`#F5EFE6`), constrained to `maxWidth = 0.94` inside the `1.18 × 0.464` scalloped walnut sign mesh (`heritage_scalloped_door_sign.png`).
- **Rhythmic Corridor Props** (`CorridorDecorations.jsx`): 8 door-preceding sofas (`chaise` on left, `cream_gold` settee on right), 8 alternating floor lamps (`Lamp A` / `Lamp B`), 9 potted plant stands, and 5 interactive `InspectableFrame` moodboards that animate off the wall toward the camera on click (`Escape` returns them).
- **Infinite Streaming** (`InfiniteCorridorManager.jsx`): Tracks `Math.floor((SEGMENT_START_Z - camera.z) / SEGMENT_LENGTH)` and keeps only `[current - 1, current, current + 1]` mounted, while `SegmentVisibilityWrapper` toggles `group.visible = false` when a segment is `> 5` units behind or `> 30` units ahead of the camera.

---

## 4. Camera Physics, Auto-Glance & Smooth Exit Blending

`src/hooks/useInfiniteCamera.js` drives hallway locomotion:
- **Multi-Input Scroll**: Unified desktop mouse wheel, mobile touch drag (`touchstart`/`touchmove`), and GSAP `Observer` inertia (`smoothing = 0.06`, `scrollSpeed = 0.025`).
- **Parallax & Mobile Swipe Glance**: Cursor normalized `[-1, 1]` shifts camera X/Y (`parallaxIntensity = 0.4`), while horizontal touch swipes rotate camera yaw up to `±0.26 rad` (`~15°`).
- **Proximity Auto-Glance**: `calculateGlance(z, segmentIndex)` smoothly turns the camera toward whichever door is within range along the current segment.
- **30-Frame Exit Blend-In**: When returning from a room (`scrollEnabled` transitions `false → true`), `savedRotation` is captured and blended over `30` frames (`~0.5s` at 60fps) while `gsap.killTweensOf(camera.position/rotation)` clears any residual tweens, preventing abrupt camera snaps.

---

## 5. Room Lifecycle, Shader Warm-Up & GPU Pause Bridge

1. **Pre-Compilation (`RoomWarmup.jsx`)**: During the initial preloader, all rooms are mounted in `<Suspense>` at `y = -500` and compiled via `gl.compileAsync(scene, camera, scene)` (falling back to `gl.compile()`), then unmounted so the first room entry has zero shader stutter.
2. **Door Entry & Vestibule (`DoorSection.jsx` + `RoomInterior.jsx`)**: Clicking a door disables `useInfiniteCamera` via `setCameraOverride(true)`, swings the door open, animates the camera through a `2.2 × 2.4 × 2.0` mini-vestibule, and mounts the registered room component from `src/config/rooms/registry.js`.
3. **WebGL Pause Bridge (`CanvasOverlayPauseBridge` in `App.jsx`)**: When an interactive DOM exhibition (`lullaby`, `desi-dreamscape`, `archive`, `gulabi-sheher`, `la-dolce-vita`, `beyond-red`, `contact`) is open and not exiting/teleporting, `setFrameloop('never')` pauses the underlying 3D corridor render loop so 100% of GPU and main-thread headroom goes to the active page.

---

## 6. The Eight Exhibition Rooms & Interactive Tech

| # | Exhibition | Key Implementation Details |
| --- | --- | --- |
| **01** | **Lullaby** (`src/components/dom/lullaby/`) | Scroll-scrubbed video hero (`IMG_1596.MP4`), interactive 3D cushion showcase, 7 botanical print collections, colour palettes, and moodboard storytelling. |
| **02** | **Desi Dreamscape** (`src/components/dom/desi-dreamscape/`) | Crossfading studio background stack (`Left ↔ Right`), dedicated R3F `<Canvas>` rendering a 3D sculptural lamp with dynamically swapped print textures across 7 prints (`Moonlit Courtyard` → `Dancing Shadows`), custom calligraphy PNG titles, and 7-dot jump dock. |
| **03** | **Neela Circus** (`src/components/dom/neela-circus/`) | Jaipur blue-pottery meets carnival showcase featuring interactive horizontal drag/flex carousels, process videos, motif & repeat galleries, colourway studies, and a print lightbox. |
| **04** | **Gulabi Sheher** (`src/components/dom/gulabi-sheher/`) | *Midnight Rose Atelier* — full-bleed lehenga hero film (`lehenga-hero.mp4`), 23 making-process photographs in a 3D interactive `Gallery variant="video-sphere"`, and a continuous 12-swatch 3D cylindrical `CircularCarousel` using direct DOM ref transforms. |
| **05** | **La Dolce Vita** (`src/components/dom/la-dolce-vita/`) | Full-viewport hero film (`dolce-vita-film.mp4`) with floating burgundy calligraphy PNG, **pinned GSAP `ScrollTrigger` 6-look swimwear crossfade** over the striped background (`look-01.png`–`look-06.png`) synced with circular arrows/dots/swipe, **10-print rotating 3D Coverflow Carousel** (`perspective(520px)`, `rotateY`, `scale`, `mask-image`, `IntersectionObserver`-gated DOM ref loop), **3D `rotateY(180deg)` motif flip card**, and cinematic video finale. |
| **06** | **Beyond Red** (`src/components/dom/beyond-red/`) | 3D video sphere hero, spiral showcase, polaroid story grids, and museum-style textile detail gallery. |
| **07** | **The Designer** (`src/components/canvas/rooms/About/`) | Infinite 3D celestial sky tunnel (`AboutRoom.jsx`, `InfiniteSkyManager.jsx`) with scrolling milestones, paper airplane, floating skill balloons, and `CreativeSkyHUD.jsx`. Unmounts HUD, `<Html>` intro, and sky world immediately on `exitRequested` so nothing clips through the hallway door on exit. |
| **08** | **Get In Touch** (`src/components/dom/contact/`) | Full-bleed sunlit textile atelier backdrop with 5 antique-gold semicircular contact archways (`Behance`, `NIFT Email`, `Personal Email`, `Instagram Personal`, `Instagram Work`), staggered reveal animations, and espresso/burgundy editorial typography. |

---

## 7. Architectural Atelier Map & Paper Teleportation

- **`AtelierMapOverlay.jsx` + `AtelierMap.scss`**: A full-viewport (`100vw × 100dvh`) architectural floor plan rendered in pure HTML, CSS, and SVG over a vintage floral parchment canvas (`atelier-parchment-bg.jpg`).
  - Symmetrical 4-left / 4-right double-lined collection rooms with curved corners, doorway swing-arc SVGs, and a central vertical gallery spine in exact `01`–`08` door order.
  - Responsive: fits all 8 rooms inside desktop viewports and converts into a vertically scrollable architectural stack (`01` → `08`) on mobile (`<= 820px`).
- **Teleportation Flow (`PaperTransition.jsx` + `TeleportRoom.jsx`)**: Clicking any room on the Atelier Map closes the map, triggers `PaperTransition` (`closing` → `teleporting` → `opening`), snaps the camera to the target room, and opens the torn-paper curtain once the destination is ready.

---

## 8. Performance Engineering & Asset Pipeline

- **Instant Hero Video Preloading (`HeroVideoPreloader` in `App.jsx`)**: Once the portfolio finishes initial load (`isLoaded`), `<link rel="prefetch" as="video">` tags and low-priority background `fetch()` calls warm the browser cache for all 4 hero `.mp4` films (`Lullaby`, `Desi Dreamscape`, `Gulabi Sheher`, `La Dolce Vita`) so they start playing immediately when a door is opened.
- **Zero-React-Re-Render 60fps Carousels**: `PrintCollection.jsx` (La Dolce Vita Coverflow) and `CircularCarousel.jsx` (Gulabi Sheher 3D Cylinder) write `transform`, `zIndex`, and `opacity` directly to element refs inside `requestAnimationFrame`, gated by `IntersectionObserver` so off-screen carousels consume `0%` CPU/GPU.
- **Mobile GPU Optimization**: Exhibition stylesheets (`GulabiSeher.scss`, `DesiDreamscape.scss`, `CreativeSky.scss`, `BeyondRed.scss`, `NeelaCircus.scss`) disable expensive `backdrop-filter` blur layers below `768px`, enable `-webkit-overflow-scrolling: touch` + `overscroll-behavior-y: contain`, and dynamically shrink 3D sphere/carousel radii to fit narrow screens.
- **Build-Time Asset Pruning (`scripts/build-custom.js` + `scripts/prune-dist-assets.js`)**: Scans source and config references to whitelist used `public/` assets and automatically prunes unused files from `dist/` (e.g., removing ~149 MB of unused legacy textures), followed by `vite-plugin-compression` gzip pre-compression.

---

## 9. Project Structure

```text
interactive-3d-portfolio/
├── public/
│   ├── assets/
│   │   ├── contact/              # Contact atelier background
│   │   ├── heritage/             # Walnut plaques, doors, sofas, lamps
│   │   ├── la-dolce-vita/        # Video, striped bg, calligraphy, 6 looks, 10 swatches, 2 motifs
│   │   ├── lullaby/              # Lullaby video & collection prints
│   │   ├── map/                  # Vintage parchment map background
│   │   ├── neela-circus/         # Lookbook, mockups & process videos
│   │   └── projects/             # Moodboards & overview plates
│   ├── desi-dreamscape/          # Hero video, studio BGs, calligraphy PNGs
│   ├── gulabi-seher/             # Lehenga film, 23 making photos, 12 swatches
│   └── fonts/                    # Bodoni-CondensedBold, Gabriola, etc.
├── scripts/
│   ├── build-custom.js           # Custom content validation + build orchestrator
│   └── prune-dist-assets.js      # Unused public asset pruner for dist/
├── src/
│   ├── components/
│   │   ├── canvas/
│   │   │   ├── corridor/         # InfiniteCorridorManager, CorridorSegment, CorridorWalls, DoorSection, CorridorDecorations
│   │   │   ├── entrance/         # EntranceDoors, EmptyCorridor, SignSystem
│   │   │   └── rooms/            # About (Creative Sky), Contact, TextileExhibition shells
│   │   ├── dom/                  # Lullaby, DesiDreamscape, NeelaCircus, GulabiSeher, LaDolceVita, Contact
│   │   └── ui/                   # NavigationUI, AtelierMapOverlay, AchievementsPanel
│   ├── config/rooms/registry.js  # Room type -> 3D component registry
│   ├── context/                  # SceneContext, SiteConfigContext, AudioManager, PerformanceContext
│   ├── hooks/                    # useInfiniteCamera, useDocumentMeta
│   ├── styles/                   # Per-exhibition SCSS modules
│   ├── App.jsx                   # Root Canvas + Overlay bridges + HeroVideoPreloader
│   └── site.config.js            # Master corridor, door sequence, and room config
├── pnpm-lock.yaml
├── vercel.json                   # SPA rewrite rules for Vercel
└── vite.config.js                # React, compression, SEO HTML generator & dev APIs
```

---

## 10. Local Development & Vercel Deployment

### Local Setup

Requires **Node.js 20+** and **pnpm** (or npm):

```bash
pnpm install
pnpm dev
```

Open `http://localhost:5173`.

### Production Build & Preview

```bash
pnpm run build     # Runs scripts/build-custom.js -> vite build + prune-dist-assets.js
pnpm run preview   # Preview dist/ locally
pnpm run lint      # Run ESLint
```

### Vercel Deployment

This repository is pre-configured for zero-config deployment on Vercel:
- **Framework Preset**: `Vite`
- **Root Directory**: `./`
- **Install Command**: `pnpm install` (synced `pnpm-lock.yaml`)
- **Build Command**: `npm run build` / `pnpm run build`
- **Output Directory**: `dist`
- **SPA Routing**: Handled by `vercel.json` (`/(.*) -> /index.html`) so direct visits and refreshes on all 8 room routes resolve cleanly.
