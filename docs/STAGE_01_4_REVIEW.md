# Stage 01.4 — Electrical typography

Published version 13. 2 December 2026. [Live AFTERHOURS](https://afterhours-night-uniform.zakes.chatgpt.site).

## Creative change

Electrical faults now belong to the headline. The photographic lighting system, five SVG regions, image-coordinate mapping, reflection masks, resize handling and two-source scheduler are removed. The photograph and its original colour treatment remain stable. The rain renderer, including the physical-mobile compatibility fix, is unchanged.

The Barlow Condensed font, scale, staggered layout, responsive wrapping, weathered off-white and distressed ink mask are retained. Inline spans identify each of the 23 letters, with natural spaces and punctuation retained as text. A scoped override prevents the base stylesheet's generic `h1 span` copper/inline-block rule from changing these wrappers. There are no new shadows, colours, outlines, transforms, images or dependencies.

One circuit selects a single letter, two or three adjacent letters within one word, or one isolated word. Faults use a substantial dip, a low hold with recovery, or partial recovery followed by a slower second dip. Targets share one timeline within an event, so a cluster reads as one electrical interruption. No whole-headline blackout is possible. Letters retain residual intensity; the word-level floor is higher to retain readability.

## Configuration and lifecycle

`dist/hero-environment.js` keeps adjustable values at the top:

| Parameter | Setting |
| --- | --- |
| First normal fault | 2.2–3.8 seconds |
| Quiet interval after recovery | 10–22 seconds |
| Single dip duration | 2.8–3.4 seconds |
| Slow second-dip duration | 3.6–4.2 seconds |
| Low hold duration | 3.0–3.8 seconds |
| Minimum residual letter intensity | 0.12 opacity |
| Minimum residual whole-word intensity | 0.28 opacity |
| Depth variation | 0.92–1.00 of configured dimming |
| Rest after cancellation | At least 1.5 seconds |

Target size, target word and recovery pattern avoid immediate repeats. Position within a word, depth and duration also vary. The headline is fully lit for most of normal use. Only opacity changes: text and layout are never replaced or displaced. The rain remains independent during faults.

The existing weather button pauses rain and headline animation together. Its accessible name, description, native tooltip and status announcement now explain this. The SVG icons, placement, targets and separate audio behaviour are preserved. Pause, offscreen state, hidden document and reduced-motion/forced-colours preferences cancel the event and restore every letter to full opacity. Resuming schedules a fresh event. Unsupported animation leaves fully visible text while supported rain remains controllable. Initialization failure leaves the headline lit and the existing bootstrap keeps rain static. A mid-event resource exception cancels partially created animations, restores all letters and disables further typography faults.

The new controller has one occasional timer and at most seven short opacity animations. It has no per-frame JavaScript loop, full-screen layer, image processing, permanent `will-change` allocation or resize observer.

## Semantics and animation safety

The semantic H1 has the complete accessible name “Nothing good happens early.” Its two visual line containers are hidden from the accessibility tree so individual letter spans are not announced. The actual words remain selectable DOM text; there is no duplicate hidden sentence or generated text. Native page copying returned the complete headline with natural line breaks, and the browser accessibility tree exposed one named H1 without letter children. Screen-reader speech itself was not tested.

All affected letters animate in phase under one event scheduler. Events cannot overlap. The shortest changing keyframe segment is 540ms, and the two dips of the slower pattern are at least 1.512 seconds apart. Normal events have at least ten seconds of fully lit rest; cancellation/development triggering also has a 1.5-second guard. No opacity exceeds one, no letters disappear completely, and the wordmark/navigation remain steady. This constrains the combined headline effect below the frequency limit described in [W3C's WCAG 2.3.1 guidance](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold), rather than relying on affected area or a pause button alone. No formal hardware flash-analysis or whole-site certification was performed.

## Verification

- `node qa/hero-typography.cjs`: 904 checks for target bounds, adjacent groups, isolated words, residual floors, varied depth/duration/patterns, slow transitions, no overlap, cancellation rest, scheduler errors and real-controller execution in a stubbed DOM. Controller checks exercise keyboard-equivalent clicks, reduced motion, forced colours, offscreen/hidden states, unsupported animation, initialization failure and partial animation creation failure.
- `node qa/rain-lifecycle.cjs`: all 75 existing checks pass. The actual rain script remains unchanged.
- `node qa/stage2-scope.cjs`: 40 comparisons protect approved typography/layout declarations, photography, assets, rain, navigation, audio/application logic, collection and later markup. The obsolete photographic lighting tests were removed and replaced with typography tests.

Before/after browser measurements covered 320 × 760, 375 × 812, 430 × 932, 768 × 1024, 844 × 390, 1440 × 1000 and 1920 × 1080. H1 and line-box positions and dimensions match the baseline. Inline “early.” measurements differ by no more than 0.063px of rounding in desktop/tablet layouts. Mobile framing and wrapping are preserved; no horizontal overflow appeared in reviewed layouts.

A normal desktop session lasted 71.067 seconds with 38 sampled full-page frames. It reached four faults and sampled all three target sizes and all three patterns. A separate 28.111-second mobile session sampled 20 frames, reaching a word fault and an adjacent-letter fault. Initialized rain samples remained running. The photograph remained present and the headline recovered. Full-page screenshot sampling is coarse and is not a continuous recording of animation smoothness. A separate viewport sequence of a local development-triggered word fault confirmed visible dimming down to the 0.28 word floor and full recovery in live rendering.

Held local targets confirmed the residual appearance. Keyboard pause immediately returned all letters to full opacity, paused rain, updated pressed state and retained visible focus. Scrolling away restored fully lit text and suspended both effects; returning resumed them. Audio toggled separately. Navigation and cap add/remove worked with a £28 subtotal; the bag was restored to empty and sound off. No application console errors appeared in reviewed states.

Separate local browser fixtures exercised reduced-motion branches, unavailable animation and initialization exceptions. They left fully lit text and the original photo visible, with static rain when appropriate. These are injected fixtures, not actual OS preference switching. Hidden-document transitions and partial animation failure were checked by executing the controller with DOM/animation stubs, not through a physical device.

Published version 13 was checked separately. It exposes 23 visual letter spans, the updated motion label and no photographic masks. Rain ran normally, all three garment images loaded, and keyboard pause restored full lettering and paused rain. Desktop/mobile full-page captures were refreshed from that publication; the mobile view had no horizontal overflow, the bag was empty and audio off. No console errors appeared.

## Local inspection and previews

Loopback-only URLs `?type-test=letter`, `?type-test=adjacent` and `?type-test=word` trigger an isolated target after initialization. Add `&hold=1` to inspect its residual state. These parameters are ignored on the public hostname. Old photographic `lighting-test` parameters no longer have an effect.

The stable screenshot paths are refreshed. Desktop's sampled GIF uses 15 actual viewport screenshots of a development-triggered word event, with normal animation and no held state. Playback is approximately 6.42 seconds, preserving sample intervals with a 300ms final frame hold. Mobile's sampled GIF uses the 20 normal-session frames, spanning about 28.07 seconds. The desktop preview uses 800px width; mobile uses 360px. No generated or interpolated frames were substituted. A native video recorder was unavailable. Sampled GIFs demonstrate the fault and recovery but do not measure live smoothness or frame rate. Stills are selected baseline, letter/group and word-fault examples, not chronological stages; the desktop word still comes from the development-triggered sequence. Collection/product captures remain the unchanged approved views.

Physical-mobile compatibility and GPU performance, Safari, actual OS media-preference changes, screen-reader speech and formal flash analysis remain unverified. Desktop-browser responsive viewports do not constitute physical-device verification.

## Files

Production: `dist/index.html`, `dist/opening.css`, `dist/hero-environment.js`. Tests: new `qa/hero-typography.cjs`, updated `qa/stage2-scope.cjs`, removed `qa/hero-lighting.cjs`. Documentation: README, this review, supersession notes in the prior lighting reviews and the screenshot index. Current full-page/hero stills, effect-state stills and sampled GIFs replace existing paths. `dist/rain.js`, `dist/rain.css`, `dist/app.js`, header/base/collection styling and all photographs remain unchanged.
