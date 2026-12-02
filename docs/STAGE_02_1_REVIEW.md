# Stage 02.1 — Atmospheric refinement

## Creative decisions

The collection now continues the night outside. The cream stock has been replaced with blackened, slightly green charcoal. The photograph's own fluorescent teal and warm reflections provide the strongest illumination; the garment images have not been regraded, filtered, regenerated or recompressed.

The collection begins at #08100C, close to the shadowed pavement, and moves gradually into #141B17 / #171D19. This low-contrast vertical tonal blend belongs entirely to the collection background. It adds no overlay to the hero, extends no rain and uses no luminous radial gradient or animated environmental effect.

A new static SVG surface combines fine monochrome grain with a much fainter, broader mottling. Its texture fades in below the boundary, leaving the join quieter. It reads as blackened print stock rather than heavy damage. No scratches, stains, decorative panels or filler were added. The old cream-paper texture was removed. Final mobile review revealed a vertical texture restart near the bottom of a tall spread; the surface now fits the section height and only repeats horizontally, removing that edge.

Weathered off-white (#E5DFD2) carries the heading and product information. A sparse mask reuses the existing campaign ink asset on The Laundrette heading; its size and typography remain intact. Last Bus Home keeps its serif treatment in tarnished copper. Supporting copy and colour information use lighter grey-green tones. Copper appears on the collection identity, selected-view underline, focus outlines and the Add to bag action.

The asymmetric layout, image proportions, flagship prominence and mobile widths are retained. Desktop row gaps reduce from 60px to 44px and the tee's initial offset from 38px to 26px; the cap sits slightly closer. This brings the spread together without filling its negative space. Mobile's existing spacing and staggered composition remain intact.

## Product dialogs

The photographic stage is deep green-black, the thumbnail area a muted green charcoal and the reading surface a softer textured charcoal. These separate surfaces give depth without cards, shadows, blur or glass effects. Off-white type and subdued green-grey secondary information remain readable. The copper Add to bag button uses dark text; the selected size is clearly reversed off-white/dark. Missing-size feedback is light warm copper.

Native dialog behaviour, image navigation, image descriptions, selected states, sizes, shopping bag logic and all disclosures are unchanged. No HTML or JavaScript changes were needed.

## Verification

### Scope and imagery

34 preserved runtime files were compared byte-for-byte with the Stage 02 checkout: every file except the collection stylesheet and the replaced background texture is unchanged. This includes `dist/index.html`, `dist/app.js`, all approved opening/rain styles and scripts, all 21 garment WebPs, the campaign photograph and wordmark. The seven garment photographs retain exactly the same source files and delivery variants. Story, ticket, closing section, footer, bag styling and audio remain untouched.

The existing `node qa/stage2-scope.cjs` checks pass (12 checks). Git whitespace validation passes. The rain implementation was not modified; no new canvas, animation library, runtime dependency or animation loop was introduced.

### Responsive browser review

The complete page was reviewed with its unchanged opening and later sections. Local browser checks covered 320 × 760, 375 × 812, 430 × 932, 768 × 1024, 1024 × 768, 1440 × 1000, 1920 × 1080 and 844 × 390 landscape. All primary photographs loaded. No page or product-dialog horizontal overflow was found. All product-dialog buttons measured at least 44 × 44 CSS pixels. Escape restored focus to the selected hoodie at every size.

Gallery arrow navigation changed the image and retained focus. A 3px copper focus outline was confirmed in the browser. Missing-size validation displayed its warm feedback colour. Hoodie M and cap One size produced a £113 subtotal, persisted after reload, and were removed to restore the empty bag. The bag itself retains its original presentation.

### Contrast and motion

Conservative calculations against #29312B (lighter than the nominal surface to allow for grain) give 10.08:1 for off-white text, 6.57:1 for colour information and 5.65:1 for disclosure text. Dialog body text is 9.59:1; gallery labels are 8.34:1. The copper button's dark text is 6.22:1. The copper accent is 4.49:1 against that conservative surface and is used for the large serif title and non-text focus/selection indicators; small hover links use a lighter copper. Unselected size boundaries are 4.29:1 against the dialog surface.

The existing reduced-motion transition rule is unchanged. The surface is a static SVG image, with no CSS filter or moving backdrop. The heading alone uses a static text mask. Photographs have no new opacity, brightness filter or blending treatment. Hardware memory and GPU performance were not profiled; the SVG is still an additional rasterised background and should be included in physical-device review.

## Publication and screenshots

Published version 10 from Site source `bddb67a6b4c3256b9865cd551e2b2f3da455a5fd` on 2 December 2026.

The public website was checked at 1440 × 1000 and 375 × 812. Its computed surface uses night-stock.svg and the new dark tonal field; the heading is weathered off-white. All primary photos loaded with filter: none. Desktop/mobile had no horizontal overflow; rain continued with 22/10 droplets. Product dialogs for all three garments were opened. Front/detail switching, a loaded embroidery close-up, selection state, Escape and focus restoration were verified. No console errors were observed and no public bag items were added.

All eight refreshed screenshots were captured from this publication. Full-page and collection images use the desktop/mobile viewports above; collection images are crops of full-page captures. Product-detail images show the native viewport. Approved hero captures and rain recordings remain unchanged.

## Files

- Modified `dist/collection.css`: background/transition, scoped colour hierarchy, subtle heading wear, desktop spacing and product-dialog presentation.
- Added `dist/assets/night-stock.svg`; removed the superseded `dist/assets/paper-grain.svg`.
- Added this review; updated root README and screenshots README.
- Replaced desktop/mobile full-page and collection screenshots, three desktop product-detail screenshots and the mobile product-detail screenshot at their stable filenames.
- Retained the approved header/hero screenshots and all rain stages/recordings unchanged.

## Known limitations

No physical mobile device was available for Stage 02.1. Desktop Chromium viewport checks do not reproduce phone graphics drivers, display calibration, memory pressure or actual touch gestures. Safari, screen-reader and OS-level reduced-motion testing remain unverified. The photographs remain fictional generated concept imagery, with the existing disclosure. No new shopping or commercial claims were introduced.
