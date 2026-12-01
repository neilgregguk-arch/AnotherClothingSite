# AFTERHOURS

An atmospheric concept streetwear store, inspired by British late-night urban culture, underground publications, worn screen printing and vintage transport signage.

**Live website:** https://afterhours-night-uniform.zakes.chatgpt.site

**Desktop screenshots:** [Current captures](screenshots/README.md)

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

The latest iteration redesigns only the header, navigation and brand wordmark. Its custom vector lettering, numbered links and inventory bag label share a near-black, worn off-white and muted industrial yellow palette. Header styles are scoped to `.ah-header`; the original application logic and subsequent sections are preserved.

## Concept-store behaviour

AFTERHOURS is a fictional label. Garments, prices and stories are illustrative. There is no checkout, payment processing, stock service, account system or mailing list. The shopping bag is stored in the visitor's browser. Sound is opt-in and generated locally using Web Audio.

The campaign photograph was generated with AI. The product artwork, wordmark and texture assets are original vector illustrations created for this concept.

## Hosting

The static site is served from `dist/` through Sites. This GitHub repository contains the website source; GitHub pushes do not automatically deploy the existing Site. Publishing continues through the Sites workflow. The repository's visibility does not control the website's audience.

## Validation

The header was reviewed at 1440px, 1051px, 1050px, 768px, 390px and 320px, with no horizontal overflow. Keyboard traversal, focus visibility, dialog Escape/focus return, add/remove bag behaviour and persistence after reload were checked. Header text contrast exceeds 4.5:1, and reduced-motion styles are included. Full cross-browser and screen-reader testing remains outstanding.
