# AFTERHOURS

An atmospheric concept streetwear store, inspired by British late-night urban culture, underground publications, worn screen printing and vintage transport signage.

**Live website:** https://afterhours-night-uniform.zakes.chatgpt.site

**Desktop and mobile screenshots:** [Current captures](screenshots/README.md)

## Run locally

Install Node.js, then run from this directory:

```sh
node serve.cjs
```

Open http://127.0.0.1:4173. The server listens on your local machine only.

No package installation or build step is required. Google Fonts requires internet access; system fonts provide a fallback.

## Source layout

- `dist/index.html` — page markup and native dialogs.
- `dist/style.css` — existing page styling.
- `dist/header.css` — isolated header and navigation component styles.
- `dist/opening.css` — Stage 01 campaign art direction, typography and responsive framing.
- `dist/rain.css` — explicit foreground glass layer and static SVG fallback.
- `dist/rain.js` — bounded Canvas 2D water simulation; density, speed and visibility settings are grouped at the top.
- `dist/app.js` — collection filters, product details, size selection, local shopping bag, payphone stories and optional synthesized ambience.
- `dist/assets/` — original campaign image, vector wordmark and texture assets.
- `serve.cjs` — dependency-free local preview server.
- `.openai/hosting.json` — identity and static output configuration for the existing hosted Site.

Stage 01 integrates the original SVG wordmark and clean, condensed navigation directly into the photograph. The campaign title becomes a lightly weathered editorial composition, with a serif Last Bus Home identity, clean supporting text and an underlined collection invitation. Mobile uses a dedicated photographic position that preserves the hooded figure and a three-line title composition. No slogans or decorative metadata have been reintroduced.

Foreground water uses 22 moving droplets on desktop and 10 on mobile, plus cached stationary beads. Small inverted samples of the campaign photograph provide refraction; shaded water surfaces, irregular contours, tapering trails and bead merging provide depth. Rendering targets 30 fps with capped pixel ratio and buffer area. Animation pauses offscreen, when the document is hidden, for reduced-motion users, or through the Pause rain control. A static SVG remains available without JavaScript or a canvas context. No external runtime dependency was added.

The campaign photograph and wordmark are unchanged. All later sections, the original base stylesheet, application logic and audio implementation are preserved. See [the Stage 01 review](docs/STAGE_01_REVIEW.md) for decisions, verification and limitations.

## Concept-store behaviour

AFTERHOURS is a fictional label. Garments, prices and stories are illustrative. There is no checkout, payment processing, stock service, account system or mailing list. The shopping bag is stored in the visitor's browser. Sound is opt-in and generated locally using Web Audio.

The campaign photograph was generated with AI. The product artwork, wordmark and texture assets are original vector illustrations created for this concept.

## Hosting

The static site is served from `dist/` through Sites. This GitHub repository contains the website source; GitHub pushes do not automatically deploy the existing Site. Publishing continues through the Sites workflow. The repository's visibility does not control the website's audience.

## Validation

Real-browser review covered 320, 375, 430, 768, 1024, 1440 and 1920px widths, plus a short desktop and mobile landscape. Separate continuous capture sessions exceeded 20 seconds on desktop and mobile. Keyboard focus, bag access/add/remove, audio controls and offscreen rain suspension were checked. Existing source and non-opening markup were compared against the preceding version.

Stage 01.1 restores normal canvas compositing and adds guarded static recovery, resize deduplication and smaller mobile buffers. See [the diagnostic report](docs/STAGE_01_1_DIAGNOSTIC.md); physical-device confirmation remains outstanding.

Run dependency-free lifecycle checks with `node qa/rain-lifecycle.cjs`. These 72 checks cover reduced motion, visibility changes, manual pause, offscreen suspension, fallback, mobile counts and the pixel cap. Canvas drawing is stubbed in these checks; they supplement the real-browser visual review. OS-level media preference emulation, physical-device performance, Safari and screen-reader verification remain outstanding.
