# Stage 01.4 - Analogue signal degradation

Published version 14. 2 December 2026. Live: https://afterhours-night-uniform.zakes.chatgpt.site

## Creative direction and reference

Electrical illumination simulation is replaced by intermittent analogue interference on the headline. The photograph establishes the stable setting; the title briefly breaks into horizontal fragments and recovers. Barlow Condensed, scale, staggered composition, off-white colour, responsive wrapping and distressed ink remain unchanged. No supporting copy or collection CTA returns.

The primary reference is Steven Hoskins' [CSS Horror Flickering Text and Image Effect](https://codepen.io/hoskinshozzy/pen/jKRqXv). Its source and browser preview were reviewed. The relevant ideas are clipped layers, horizontal displacement and short bursts separated by quiet periods. This is an original implementation of those general techniques: no Pen source blocks, images, fonts, horror content, background animation or demonstration assets are incorporated. There is no runtime CodePen dependency. The reference is credited here; no third-party implementation was copied requiring a source-code licence or attribution notice.

## Implementation and patterns

The semantic H1 contains the original two line spans and responsive `early.` span. Individual electrical-letter wrappers are removed. Three absolutely positioned visual copies use identical markup and the same scoped headline styling, including the ink mask. They share dimensions and responsive line breaks. Their parent is `aria-hidden`, non-interactive and excluded from text selection.

For a displaced band, an even-odd polygon subtracts only that band from the primary title. A clipped copy replaces it and moves horizontally. Unaffected lettering stays stationary. This creates tearing rather than placing a duplicate over intact text. Replacement fragments are prepared before applying the original cut; an exception restores the H1 immediately. A ghost leaves the original untouched.

| Pattern | Character | Duration | Maximum horizontal offset |
| --- | --- | --- | --- |
| Tracking | Two narrow slices moving in opposite directions | 1.15-1.40s | 0.13em |
| Tearing | A pronounced section displaced and eased back | 1.25-1.50s | 0.20em |
| Ghost | A faint offset portion of the title | 1.30-1.50s | 0.09em |
| Compound | A tear, thin counter-shift and small ghost | 1.70-1.90s | 0.23em |

Band placement, thickness, direction and duration vary. Compound events have lower selection weight; the previous pattern cannot repeat immediately. Ghost opacity is capped at 0.23. Solid fragments retain the original colour without brightness pulsing. At most 20% of title height is replaced by solid fragments, with a separate small ghost where appropriate. There is no complete headline disappearance.

CSS keyframes make one outward displacement, a brief hold and clean recovery. No rapid direction-flip loops, permanent scanlines, RGB separation, substituted characters or whole-title shaking are used. JavaScript schedules events and configures static clips; it has no per-frame animation loop. Everything is clean between events. The photo, wordmark and navigation never receive interference.

## Configuration, controls and resilience

SETTINGS at the top of `dist/hero-environment.js` controls the first event (2.2-3.8 seconds), subsequent quiet time (5-12 seconds), durations, offsets, pattern weights, ghost opacity and a minimum 1.8-second rest after cancellation/manual triggering. Only one event can run. Keyframes are grouped at the end of `dist/opening.css`.

The existing weather icon pauses rain and analogue interference. Its accessible name, description, tooltip and announcement are updated. Icons, placement, 44px targets and focus styling remain. Audio stays separate and opt-in, using unchanged application code.

Pause, reduced motion, forced colours, offscreen and hidden-document states cancel pending/active interference, remove the H1 clip and hide the copies. Reduced-motion/forced-colours CSS independently enforces the clean state. Unsupported clipping or unavailable effect styling leaves the primary title intact while supported rain remains controllable. Complete initialization failure uses the existing static-rain bootstrap. Partial layer-configuration failure restores all layers and the original H1.

Per-letter dimming, electrical configuration/patterns, old development triggers and electrical tests are removed. Photographic masks, reflection mapping and source scheduling remain absent. No canvas, video, image processing, blend mode, new filter, font or dependency is added. Copies occupy only the headline region and are hidden outside events. No permanent `will-change` promotion or new full-scene buffer is used. The Stage 01.1 rain renderer and mobile safeguards are byte-for-byte unchanged. GPU memory and hardware performance were not benchmarked.

## Accessibility and flashing assessment

The browser accessibility tree exposes one complete named H1 and excludes active copies. Native copying returns the headline once, with natural line breaks. Visual layers use `pointer-events:none` and `user-select:none`; they do not become additional selectable content. Screen-reader speech was not tested.

All fragments are coordinated as one event. Each solid band makes one spatial excursion and returns; a ghost has one low-opacity appearance/recovery. Bands are vertically separated, the main text does not undergo brightness cycling and events cannot overlap. Normal events have at least five seconds of stable rest. The assessment follows [W3C WCAG 2.3.1 guidance](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold): limit flash frequency or remain below applicable thresholds. The reviewed effect contains no rapid white/red pulses, full-screen flashes or continuous flicker. Spatial movement still changes edge luminance, so this is a design/source and browser assessment, not formal pixel-level flash certification. Hardware flash analysis and a full accessibility audit remain outstanding.

## Verification

- `node qa/hero-signal.cjs`: 509 checks covering band/displacement bounds, rarer compound weighting, variation/non-repetition, non-overlap/rest scheduling, controls, preferences, hidden/offscreen lifecycle, public query isolation, unsupported CSS/styles, initialization failure and partial configuration recovery. Controller lifecycle tests execute the real source with DOM/style stubs.
- `node qa/rain-lifecycle.cjs`: 75 existing checks pass; the renderer remains unchanged.
- `node qa/stage2-scope.cjs`: 42 comparisons protect headline layout/type/mask/framing declarations, identical duplicate markup, rain, application/audio, shopping, navigation, collection and original assets.

Before/after browser measurements covered 320x760, 375x812, 430x932, 768x1024, 844x390, 1440x1000 and 1920x1080 viewports. H1 position/dimensions and line boxes match after accounting for scroll. Removing the old letter wrappers changes inline `early.` metrics by at most 0.063px of rounding. All four peak patterns were inspected on desktop/mobile with no horizontal overflow. Copies inherit the same responsive rules; interference does not change layout dimensions.

A normal desktop session lasted 68.792 seconds, sampling 326 viewport frames. It reached seven naturally scheduled events covering all four patterns. Rain remained running in every sample. The photograph stayed present and the title recovered between events. There was a sampling gap between tool calls, without reload/pause during the session.

Separate desktop/mobile demonstrations lasted 20.072 and 20.002 seconds, with 116 actual frames each (about 5.8 sampled frames per second). Both show all four patterns. These use normal CSS animations with a local-only two-second quiet interval so all patterns can be reviewed quickly. Production timing remains 5-12 seconds. There are no generated/interpolated frames or held states in the GIFs. Native video recording was unavailable; sampled previews demonstrate events, not native frame rate or physical-device smoothness.

Keyboard pause restored `clip-path:none`, hid copies and paused rain with accurate state and visible focus. Scrolling to the story suspended both effects and restored the clean title; returning resumed them. Active-copy accessibility and selection checks passed. Audio toggled separately. Cap add/remove produced the correct GBP28 subtotal; bag and audio were restored to empty/off. No console errors appeared in reviewed states.

Browser fixtures exercised reduced-motion branches, unsupported clipping and initialization failure. Each left the original headline and photo visible with appropriate rain behaviour. These are injected fixtures, not actual OS preference switching. Hidden-document transitions and partial failure are covered by controller tests, not physical background-tab testing.

Published version 14 was checked separately: three signal copies were present, old letter/mask elements were absent, all three garment photos loaded, and the new control restored a clean title and paused rain. Desktop/mobile captures were taken with the existing motion pause for a clean base view, then motion was re-enabled. The mobile page had no horizontal overflow, bag was empty, sound off and no console errors appeared.

## Inspection and deliverables

Loopback-only `?signal-test=tracking`, `tearing`, `ghost` or `compound` triggers that pattern; `&hold=1` holds its inspection state. `?signal-test=demo` cycles all four at a short review interval. Queries are ignored on the public hostname and add no visible controls. Old electrical `type-test` and photographic `lighting-test` parameters are removed.

Current desktop/mobile full-page and hero captures are refreshed. Named `signal-tracking.jpg`, `signal-tearing.jpg`, `signal-ghost.jpg` and `signal-compound.jpg` show held local inspection states; animated sequences separately demonstrate movement. Six obsolete `rain-stage-*` electrical stills are removed. Stable `rain-preview.gif` paths now show actual analogue interference with rain, approximately 19.87 seconds desktop and 19.85 seconds mobile after the first sample. Intervals are preserved. Approved collection/product views remain unchanged.

Physical mobile hardware, Safari, OS preference switching, screen-reader speech, GPU performance and formal flash analysis remain unverified. Desktop responsive viewports are not physical-mobile verification.

Production files: `dist/index.html`, `dist/opening.css`, `dist/hero-environment.js`. Tests: new `qa/hero-signal.cjs`, updated `qa/stage2-scope.cjs`, removed `qa/hero-typography.cjs`. Documentation: this replacement review, README, prior supersession labels and screenshot index. Screenshots/previews replace the current effect set. All unrelated application sections and assets are preserved.
