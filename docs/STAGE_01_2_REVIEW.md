# Stage 01.2 — Environmental lighting and hero minimalism

Historical review. The photographic lighting implementation and its tests are replaced by [Stage 01.4 analogue signal degradation](STAGE_01_4_REVIEW.md). The approved hero design and rain are retained.


Published version 11. 2 December 2026. Live: https://afterhours-night-uniform.zakes.chatgpt.site

## Presentation

Removed the hero's Last Bus Home caption, supporting sentences and collection CTA, including their containers and obsolete styles. Collection access remains in the existing navigation. The unchanged headline sits lower without increasing its type size, exposing more wet pavement. Mobile landscape can now fit the opening in a 390px viewport rather than retaining space for removed copy. The photograph, crop rules, wordmark, navigation, collection and subsequent sections are preserved.

Two consistent SVG buttons sit bottom-right without permanent labels, borders or backgrounds. The rain symbol controls rain and electrical lighting together; its slash indicates paused motion. The speaker reflects the existing audio toggle. Both have accessible names, native tooltips, visible keyboard focus and 44px targets. A description explains the combined motion control; a status region announces manual changes. Audio remains opt-in, using the unchanged application implementation.

## Local lighting

`dist/hero-environment.js` owns configuration, source-coordinate mapping, independent scheduling and control coordination. Its SETTINGS block documents the original 1536 × 1024 photograph, source rectangles, affected regions, timing and opacity keyframes. Five small transparent SVG regions darken existing illumination: the amber sign and its pavement reflection; one upper-right fluorescent tube, nearby tiled/window surfaces and its pavement reflection. No new light, scene clone, full-scene canvas or runtime dependency was added. The SVG gradient fills shape these local masks; there is no animated filter or global brightness operation.

The sign first varies after 5–8 seconds, then rests 15–40 seconds between events. The tube starts independently after 11–14 seconds, then rests 20–45 seconds. Events last 3.2 and 2.8 seconds, respectively. Gentle keyframes create two uneven intensity troughs and return to zero darkening. Maximum source overlay opacity is 0.27 for the sign and 0.23 for the tube, with a small random gain below those limits. Sign reflections use 28% of the source amplitude; tube surfaces and pavement use 22% and 12%. All regions for a source share their animation start time and keyframe offsets. Rain continues independently during events.

Mapping reproduces CSS background-cover sizing and the photograph's computed background position. If a source is outside the visible crop, its associated regions are suppressed together. For example, the sign is clipped in the 1920 × 600 layout, while the tube remains active. Geometry updates on resize without restarting an otherwise unchanged schedule.

The Web Animations API animates only the opacity of these small SVGs. There is no new per-frame JavaScript loop. Each source has its own infrequent timer. Pausing, leaving the hero or hiding the document cancels pending and active lighting work and restores original illumination. Reduced-motion and forced-colours preferences produce a stable scene and explain the disabled motion control. Unsupported animation, image errors or initialization failure leave the original photograph untouched. Bootstrap starts rain paused, so a failed controller cannot leave uncontrolled animation; the existing static wet-glass fallback remains available.

The Stage 01.1 mobile-safe canvas context, transparency, drawing, DPR limits and buffer budgets are preserved. Rain changes are limited to receiving the shared motion state instead of owning a text button. `app.js`, including audio, shopping and product logic, is unchanged.

## Development testing

On loopback only, use `?lighting-test=sign` or `?lighting-test=tube` to isolate an event. Add `&hold=1` to inspect peak mask alignment. These parameters are ignored on the public hostname and add no visible debugging controls. Normal production timing is unchanged.

Dependency-free checks:

- `node qa/hero-lighting.cjs`: 72 checks for cover geometry, clipped-source suppression, slow bounded keyframes, synchronized reflection timing, independent scheduling, cancellation and failures.
- `node qa/rain-lifecycle.cjs`: 75 checks for transparency, synchronized context, lifecycle, shared motion state, resize deduplication, mobile budgets and static recovery. Canvas drawing is stubbed.
- `node qa/stage2-scope.cjs`: 39 comparisons against approved commit dc581b7, protecting later sections, assets, navigation, headline, application/audio code and the mobile-safe rain renderer. The intended shared-control bootstrap change is allowed explicitly.

## Browser verification

Reviewed 320 × 760, 375 × 812, 430 × 932, 768 × 1024, 1024 × 768, 1440 × 1000, 1920 × 1080, 844 × 390 and 1920 × 600 viewports. No horizontal overflow was found. Headline and controls fit, masks follow their photographic sources, and both control targets remain at least 44px. Held individual events confirmed that the upper-right tube changes locally while the lower tube remains lit.

A 62.531-second desktop browser session recorded two sign and two tube events, with rain running at each sampled check and the photograph continuously present in observed frames. A separate 23.949-second mobile viewport session sampled one event from each source. Source and reflection opacity samples had the configured ratios. Pausing during an active event immediately cleared all five overlays and stopped rain. Keyboard resume restored both effects with visible focus. Scrolling away suspended effects; returning resumed them. Audio icon/tooltip states followed actual enabled state. Product add/remove and the shopping bag were checked, then restored to empty. No console errors were observed.

Separate local fixtures exercised reduced-motion branches, unsupported lighting animation and initialization exceptions in a real browser. These are controlled test branches, not OS-level preference tests. The photograph remained visible, with static rain for reduced motion and bootstrap failure; unavailable lighting did not prevent supported rain. Unit checks cover document-hidden transitions; a genuine background-tab transition was not separately observed.

Animation previews replace the existing stable rain-preview filenames. They contain actual screenshots from the matching local build, cropped to the hero: 30 desktop frames at 800px width and 18 mobile frames at 360px width. Timing preserves observed sampling intervals, including the gap between tool calls. GIF playback spans about 60.96 and 22.64 seconds after the first captured frame. There was no native video recorder. These sampled previews show lighting states and water changes; they do not measure live smoothness or establish frame rate. The three stills show arrival, an observed sign event and an observed tube event. No synthetic or held test frames were substituted.

Published verification confirmed the new hero, shared pause/resume control and source-aligned lighting on the live website. Full-page and hero captures were refreshed from that publication; no browser console errors appeared.

## Accessibility and limitations

Lighting only dims small photographic areas, never exceeds original brightness and has no saturated red or global flash. Two troughs within each source event are more than one second apart, limiting combined source troughs to at most two per second. This is deliberately below the three-flashes-per-second rule described in the [W3C flashing-content guidance](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold). Smooth local transitions, reduced-motion handling and a direct pause control further limit exposure. This design assessment is not a formal whole-site accessibility certification.

Physical mobile hardware, Safari, screen-reader output, actual OS media-preference switching and sustained device GPU performance remain unverified. Desktop-browser mobile viewports do not establish physical-mobile compatibility. The earlier rendering fix is preserved and the primary photograph is independent of the optional lighting, but physical-device confirmation is still useful.

## Files

Production: `dist/index.html`, `dist/opening.css`, `dist/rain.js`, new `dist/hero-environment.js`. Verification: `qa/rain-lifecycle.cjs`, `qa/stage2-scope.cjs`, new `qa/hero-lighting.cjs`. Documentation: this review, README and screenshot index. Current full-page, hero, lighting stills and sampled GIFs replace their existing screenshot paths; approved collection/product views remain unchanged.
