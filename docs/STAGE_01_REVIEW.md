# Stage 01 — The opening experience

## Creative decisions

The original laundrette photograph now fills the entire opening, including the navigation area. Localised top, left and pavement scrims support text while preserving the fluorescent interior, warm sign, wet reflections and hooded figure. The original SVG wordmark is retained without alteration. Clean Barlow Condensed navigation replaces Courier and sits directly on the photograph.

The title is anchored low in the scene, with an offset second line on desktop. A sparse, newly drawn ink mask replaces the heavily cut lettering. Barlow Condensed supplies the display voice; DM Sans supplies supporting copy; an italic serif gives Last Bus Home an independent relationship to the title. The collection invitation is an underlined editorial link with an accessible target, rather than an orange button. No new slogans, metadata or decorative icons were added.

Mobile photography shifts towards the right-hand doorway, keeping the hooded figure. A compact transparent header and three-line title use the available space deliberately. Short landscape uses a shallower composition so the CTA remains in the initial viewport.

## Foreground water

The layer order is explicit: photograph, photographic treatment, water, then copy/controls and header. Canvas 2D replaces the four CSS runners. It uses 22 moving droplets on desktop and 10 on mobile, cached stationary beads, four irregular contour families with varied dimensions, inverted image sampling for refraction, shaded water skins, variable trails, delayed starts and changing velocities. Droplets absorb beads they encounter, increasing their width and temporarily elongating.

Settings for density, speed, visibility, frame cap, DPR cap and pixel budget are grouped at the top of `dist/rain.js`. No external runtime package was introduced. Rendering uses requestAnimationFrame, targets 30 fps, caps DPR at 1.5 and each full-scene buffer at approximately 2.4 million pixels. Sprites/paths are cached; model objects are reused between resize events. Offscreen/hidden, reduced-motion and manually paused states stop the frame loop. A static SVG is available if script or canvas rendering is unavailable.

The Pause rain control is deliberately functional accessibility support. The existing audio system and its opt-in behaviour are untouched.

## Responsive browser checks

| Viewport | Result |
| --- | --- |
| 320 × 760 | No overflow or title clipping; figure retained; 10 droplets |
| 375 × 812 | Mobile art direction and CTA reviewed; 10 droplets |
| 430 × 932 | No overflow, clipping or navigation overlap |
| 768 × 1024 | Tablet composition and navigation reviewed |
| 1024 × 768 | Title/photography balance and CTA reviewed |
| 1440 × 900 and 1440 × 1000 | Desktop composition and foreground water reviewed |
| 1920 × 1080 | Large-screen bounds and composition reviewed |
| 1440 × 600 | Short desktop layout fits |
| 844 × 390 | Landscape refined to a 440px hero; CTA bottom at 370px; no overlap/overflow |

Separate desktop and mobile screenshot capture sessions ran continuously for 21.3 and 20.0 seconds. The water was reviewed at several stages. The sampled GIFs are intentionally documented as low-frame-rate capture sequences, not native video or a smoothness benchmark.

## Accessibility and application verification

- Keyboard traversal through skip link, wordmark, navigation and bag; visible focus outline confirmed.
- Bag opened with Enter; Escape returned focus to its trigger. Product add/remove and £28 cap subtotal confirmed; test item removed.
- Existing audio toggled on and off without autoplay; its implementation is byte-for-byte unchanged.
- Manual rain pause/resume and observer suspension below the hero verified in-browser.
- Overlay is aria-hidden and pointer-transparent, with all text/control layers above it.
- 22 Node lifecycle assertions passed for reduced motion, hidden-document events, offscreen suspension, manual pause, counts, buffer cap and missing-context fallback.
- Scope comparison passed: `dist/style.css`, `dist/app.js` and every section after the hero are unchanged.

## Files

Modified: `dist/index.html`, `dist/header.css`, `dist/rain.css`, root README and screenshots README. Created: `dist/opening.css`, `dist/rain.js`, `dist/assets/campaign-ink.svg`, `dist/assets/glass-fallback.svg`, `qa/rain-lifecycle.cjs`, this review, animation-stage stills and sampled GIFs. Removed: obsolete `dist/assets/window-rain.svg`. Replaced: the four canonical desktop/mobile screenshots.

## Limits

The available browser has no native video recording or CSS-media-preference emulation. Reduced-motion/hidden-document branches were exercised by lifecycle tests; the in-app browser did not expose a genuine hidden-document transition when opening another tab. Real-browser manual pause and offscreen suspension were verified. OS-level reduced-motion behaviour, real-device performance, screen readers and Safari remain unverified. Rain is a bounded visual model, not a fluid simulation. The GIFs undersample the live effect and cannot establish its frame rate.

The published Stage 01 site was separately checked at 1440 � 1000 and 375 � 812: canvas rendering, expected droplet counts, loaded fonts, mobile overflow and console errors were checked. Published-page screenshot calls timed out, so the refreshed screenshot set uses the identical local build captured earlier.
