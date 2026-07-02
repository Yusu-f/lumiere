# LUMIÈRE — Parfums de lumière

A fully animated single-page marketing site for a fictional luxury fragrance house.
Four extraits — **Noir · Blanc · Rouge · Azur** — one crystal flacon.

**Live:** https://yusu-f.github.io/lumiere/

## Stack

- **React + Vite**, **Tailwind v4** (layout), **GSAP + ScrollTrigger** (scroll animation),
  **Three.js r128** (3D bottle), **Lenis** (smooth scroll), **Framer Motion** (micro-interactions).
- All imagery and the film were generated with **Higgsfield** (`nano_banana` stills,
  **Seedance 2.0** native-4K video, background remover for cutouts). Masters live in `raw/`,
  web-sized derivatives in `public/media/`.

## Run

```bash
npm install
npm run dev        # http://localhost:4240
npm run build      # production bundle in dist/
```

Deploys to GitHub Pages via Actions on push to `main` — Vite builds with
`base: /lumiere/`; media is referenced base-relative so dev stays at `/`.

## Sections

1. **Hero** — layered mouse parallax, letter-stagger title, floating wisp/petals/ribbon
   with pointer-proximity repulsion, scroll-out scrub.
2. **Collection** — four scent cards, 3D hover tilt + cursor glare, accent-glow shadows.
3. **Le Film** — pinned Seedance 4K reveal: framed video scales to full-bleed on scrub,
   plays through a hold, then releases.
4. **Notes pyramid** — top/heart/base tiers, 3D tilt cards, scroll-grown gold thread.
5. **Maison** — silk backdrop, clip-path image unveil, parallax, word-stagger pull-quote.
6. **Essences** — pinned Three.js crystal bottle; scroll spins it (1 turn per scent) while
   liquid, label, caustics, glow, backdrop and typography crossfade noir → blanc → rouge → azur.
   Fully deterministic from scroll progress — scrubs cleanly both directions.
7. **CTA / footer** — private-allocation email capture.

Site-wide: custom animated cursor, accent color bus (smoke background + nav dot follow the
active scent), animated smoke-blob canvas reacting to mouse + scroll velocity, film grain.

## Three r128 gotchas encoded in `src/three/BottleScene.js`

- `transmission` renders **black** on an alpha canvas (needs a scene-behind buffer) — glass
  is opacity + clearcoat + a multi-light rig instead.
- A PMREM envMap on lit materials also rendered black here — no envMaps anywhere.
- r128 treats hex material colors as **linear** while outputting sRGB — every authored color
  goes through `convertSRGBToLinear()` or the palette washes out.

## Debug hooks

`window.__lumiere` exposes `lenis`, `bottle` (the Three scene), `spin` and `video`
(pin progress values) for headless probes.
