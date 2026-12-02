# AFTERHOURS

An atmospheric concept streetwear store, inspired by British late-night urban culture, underground publications, worn screen printing and vintage transport signage.

**Live website:** https://afterhours-night-uniform.zakes.chatgpt.site

Current opening: Stage 01.4 analogue signal degradation, with a stable photograph and unchanged rain renderer.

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
- `dist/hero-environment.js` — analogue headline interference and the shared environmental motion control; adjustable SETTINGS at the top.
- `dist/collection.css` — scoped night-stock editorial and photographic product-dialog styles.
- `dist/app.js` — photographic catalogue/gallery, retained filter capability, size selection, local shopping bag, payphone stories and optional synthesized ambience.
- `dist/assets/` — original campaign image, vector wordmark, textures and responsive generated garment photography.
- `serve.cjs` — dependency-free local preview server.
- `.openai/hosting.json` — identity and static output configuration for the existing hosted Site.

Stage 01.2 retains the original SVG wordmark, navigation and weathered headline within the photograph. The hero caption and CTA are removed, leaving more pavement visible. Last Bus Home remains the collection identity. Mobile retains its dedicated photographic position and three-line title composition.

Foreground water uses 22 moving droplets on desktop and 10 on mobile, plus cached stationary beads. Small inverted samples of the campaign photograph provide refraction; shaded water surfaces, irregular contours, tapering trails and bead merging provide depth. Rendering targets 30 fps with capped pixel ratio and buffer area. Rain and headline interference pause together through the weather icon, offscreen, when hidden and for reduced-motion users. A static SVG remains available without JavaScript or a canvas context. Audio is controlled separately by the speaker icon. No external runtime dependency was added.

The campaign photograph and wordmark are unchanged. All later sections, the original base stylesheet, application logic and audio implementation are preserved. See [the Stage 01 review](docs/STAGE_01_REVIEW.md) for decisions, verification and limitations.

## Concept-store behaviour

AFTERHOURS is a fictional label. Garments, prices and stories are illustrative. There is no checkout, payment processing, stock service, account system or mailing list. The shopping bag is stored in the visitor's browser. Sound is opt-in and generated locally using Web Audio.

The campaign and garment photographs are AI-generated concept imagery. The wordmark and textures are original vector assets created for this concept.

## Hosting

The static site is served from `dist/` through Sites. This GitHub repository contains the website source; GitHub pushes do not automatically deploy the existing Site. Publishing continues through the Sites workflow. The repository's visibility does not control the website's audience.

## Validation

Real-browser review covered 320, 375, 430, 768, 1024, 1440 and 1920px widths, plus a short desktop and mobile landscape. Separate continuous capture sessions exceeded 20 seconds on desktop and mobile. Keyboard focus, bag access/add/remove, audio controls and offscreen rain suspension were checked. Existing source and non-opening markup were compared against the preceding version.

Stage 01.1 restores normal canvas compositing and adds guarded static recovery, resize deduplication and smaller mobile buffers. See [the diagnostic report](docs/STAGE_01_1_DIAGNOSTIC.md); the user reported the original physical mobile issue appeared resolved, and Stage 02 preserves this fix unchanged.

Run dependency-free lifecycle checks with `node qa/rain-lifecycle.cjs` (75 checks) and `node qa/hero-signal.cjs` (509 checks). These cover reduced motion, lifecycle, shared pause, fallback, mobile budgets, clipping bounds, signal scheduling and controller failure recovery. Canvas drawing is stubbed. OS-level media preference switching, physical-device performance, Safari and screen-reader verification remain outstanding.

## Stage 02 — The Laundrette

An atmospheric photographic editorial replaces the three illustrated cards. Seven original garment photographs have responsive WebP variants; the flagship hoodie leads an asymmetric spread. Native product dialogs offer labelled image views, keyboard navigation, existing sizing and bag behaviour. Visible filters are removed while category data/filter capability remain.

See [the review](docs/STAGE_02_REVIEW.md), [image prompts](docs/STAGE_02_IMAGE_PROMPTS.md) and [asset manifest](docs/STAGE_02_ASSETS.json). Run `node qa/stage2-scope.cjs` for 42 current approved-source and asset comparisons (requires the Git checkout and its reference commit). Real-browser checks covered all seven requested widths and landscape; physical-device testing remains outstanding.

## Stage 02.1 — The night continues

The collection now uses blackened stock, charcoal and oxidised green with weathered off-white type and restrained copper controls. A collection-owned tonal transition joins the pavement, while the existing photography supplies the light. Product dialogs share the dark material treatment. All imagery, application code, opening styles and unrelated sections are unchanged. See [the refinement review](docs/STAGE_02_1_REVIEW.md).

## Stage 01.2 — Environmental lighting and hero minimalism

Occasional independent local dimming affects the existing amber sign and one fluorescent tube, with synchronized nearby reflections. Small SVG opacity animations map to the original photograph's cover crop and disappear when their source is clipped. The original photograph and Stage 01.1 mobile compositing safeguards are preserved. The opening was sampled over 62.5 seconds on desktop and 23.9 seconds in a mobile viewport. See [the implementation and verification review](docs/STAGE_01_2_REVIEW.md), including local-only test URLs and known limitations. Published version 11.


## Stage 01.3 - Lighting calibration

The sign now dips visibly towards an unpowered state (maximum overlay opacity 0.88), while one fluorescent tube reaches 0.75. Stronger synchronized reflections, three non-repeating fault patterns and varied duration/gain create recognisable ageing electrics. Separate source schedules share a no-overlap interlock and a 1.2-second baseline recovery gap. The tube mask follows the luminous segments around the window frame. All other production files, including composition, controls and mobile-safe rain, are unchanged. See [calibration decisions and verification](docs/STAGE_01_3_REVIEW.md). The normal desktop observation lasted 77.3 seconds; mobile viewport observation lasted 27.1 seconds. Published version 12.


## Stage 01.4 - Analogue signal degradation

Electrical dimming is replaced by brief tracking errors, signal tears, monochrome ghosts and occasional compound interference. Three clipped visual copies share the original headline typography while the semantic H1 stays stable and selectable. The supplied CodePen inspired the layered clipping approach; all implementation code is original and no demonstration assets or runtime dependencies are included. The weather icon pauses rain and interference together. Photo, navigation, collection, audio/application logic and mobile-safe rain remain unchanged.

See [the implementation review](docs/STAGE_01_4_REVIEW.md) for configuration, reference interpretation, local-only test URLs, accessibility assessment and verification. A normal desktop session covered 68.8 seconds and seven events. Current sampled desktop/mobile GIFs show every pattern at a local-only review cadence. Published version 14.
