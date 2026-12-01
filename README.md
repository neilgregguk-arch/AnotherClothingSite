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
- `dist/app.js` — collection filters, product details, size selection, local shopping bag, payphone stories and optional synthesized ambience.
- `dist/assets/` — original campaign image, vector wordmark and texture assets.
- `serve.cjs` — dependency-free local preview server.
- `.openai/hosting.json` — identity and static output configuration for the existing hosted Site.

The current refinement removes decorative metadata, numbered navigation, repeated slogans, product taglines and interface embellishments. The existing wordmark, campaign photography, main typography, Last Bus Home identity, product information and transit ticket narrative are retained. Header styles remain scoped to `.ah-header`; filters, size selection, the local shopping bag, ambience and payphone interactions remain functional.

## Concept-store behaviour

AFTERHOURS is a fictional label. Garments, prices and stories are illustrative. There is no checkout, payment processing, stock service, account system or mailing list. The shopping bag is stored in the visitor's browser. Sound is opt-in and generated locally using Web Audio.

The campaign photograph was generated with AI. The product artwork, wordmark and texture assets are original vector illustrations created for this concept.

## Hosting

The static site is served from `dist/` through Sites. This GitHub repository contains the website source; GitHub pushes do not automatically deploy the existing Site. Publishing continues through the Sites workflow. The repository's visibility does not control the website's audience.

## Validation

The refinement was reviewed on desktop, tablet and mobile, including 320px-wide screens. Collection filters, required size selection, bag totals, persistence after reload, item removal, ambience and payphone stories were checked in the browser. Keyboard focus, dialog Escape/focus return and reduced-motion CSS are preserved. The main wordmark and campaign image are unchanged. Full cross-browser and screen-reader testing remains outstanding.
