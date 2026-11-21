# FORMA — Digital Atelier

An architectural, gallery-grade interactive showcase for **FORMA — Digital Atelier**, combining Swiss internationalist typography, warm limestone gallery restraint, a 100% procedural Three.js / GLSL 3D sculpture system, and choreographed GSAP + Lenis spatial motion.

**Live Exhibition (GitHub Pages):** https://jiuyang5354.github.io/forma-digital-atelier/

---

## Architecture & Highlights

- **Procedural Three.js Sculpture (`src/three/`)**
  - Custom `BufferGeometry` assemblies built directly in mathematics: a seamless Bishop-frame `(2, 3)` Manifold Ribbon, an 18-flute Monolith Core, and chamfered dual-axis Datum Rings (adaptive LOD for desktop & mobile).
  - Custom GLSL shaders injected via `MeshPhysicalMaterial.onBeforeCompile`: 3D Ashima Simplex Noise harmonic morphing with finite-difference normal recomputation, anisotropic brushed-metal micro-roughness, controlled architectural Fresnel separation, and anti-aliased `fwidth()` topographic iso-contours.
  - Procedural museum studio HDRI lighting (`@react-three/drei` `<Environment>` + `<Lightformer>` softboxes + `<ContactShadows>`) across **Gallery Daylight**, **Chiaroscuro**, and **Warm Monolith** rigs.
- **Spatial Narrative Across 6 Chapters**
  1. **01 / Hero** — True 3-layer spatial occlusion interlocking solid background wordmark, live 3D sculpture, and foreground hairline outline typography with direct drag-to-rotate.
  2. **02 / Manifesto** — Swiss editorial asymmetry, masked line reveals, and interactive architectural photo cutout deconstruction (`CutoutSentence`).
  3. **03 / Selected Works** — Switchable `01 / Curated Plates` (asymmetric parallax plates) and `02 / Swiss Index` (velocity-skewed hover preview ledger), live 3D sculpture material preview on hover, and slide-over Exhibition Dossier Drawer.
  4. **04 / Digital Sculpture** — Center-stage interactive 3D plinth with live material (`Titanium`, `Ceramic`, `Quartz`, `Bronze`), lighting, topology, morph/explosion sliders, and live vertex/FPS telemetry.
  5. **05 / Process** — Scroll-synchronized 4-phase timeline driving axial 3D deconstruction.
  6. **06 / Contact** — Live Zurich / Tokyo studio clocks, one-click email copy, and validated commission brief form.
- **Live Gallery Controls**
  - Bottom-left **Invert color** polarity toggle (Warm Limestone Ivory ↔ Obsidian Studio) and hidden-by-default **Tweaks** panel (`T` key) for live accent, material, lighting, 12-column Swiss grid overlay, contours, and reduced-motion controls.

---

## Tech Stack

- React 18 · TypeScript 5 · Vite 6
- Three.js · React Three Fiber · Drei · Custom GLSL
- GSAP · ScrollTrigger · Lenis · Motion
- Pure CSS Custom Properties Design Token System

---

## Local Development

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```
