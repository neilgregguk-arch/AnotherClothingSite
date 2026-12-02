# Stage 01.3 — Environmental lighting calibration

Historical review. The photographic lighting implementation and its tests are replaced by [Stage 01.4 analogue signal degradation](STAGE_01_4_REVIEW.md). The approved hero design and rain are retained.

Published version 12. 2 December 2026. [Live AFTERHOURS](https://afterhours-night-uniform.zakes.chatgpt.site).

## Calibrated appearance

The existing SVG lighting system is retained. The sign now visibly loses power, partly recovers, dips deeply and returns to its original illumination. Its main double-dip keyframes use `[0, 0.65, 0.25, 0.88, 0.35, 0]`. The upper-right fluorescent tube reaches 0.75 darkening opacity. The other tubes remain steady. These values are overlay opacity, not measured light-output percentages.

The sign's existing feathered mask preserves faint lettering and housing detail at its maximum state. Inspection at the higher tube intensity exposed a dark-bar appearance in the previous broad core mask. The refined tube core follows two narrow, tapered luminous segments around the intervening window mullion, with soft vertical falloff and a subdued green-grey tint. It removes the tube's emission while preserving its physical shape and the window frame. The original source bounds and responsive coordinate geometry are unchanged.

Reflection weights are now 0.65 for the sign pavement, 0.50 for nearby fluorescent surfaces and 0.45 for fluorescent pavement. They share the corresponding source's keyframe offsets, duration, gain and animation start time. The existing soft elliptical masks retain photographic detail without hard rectangular reflection patches. Unrelated reflections, text, navigation and rain are stable through each event.

## Adjustable behaviour

All timing, patterns, opacity limits, reflection weights and the shared recovery gap live in SETTINGS at the top of `dist/hero-environment.js`.

| Source | First event | Quiet interval after event | Event duration | Maximum source opacity |
| --- | --- | --- | --- | --- |
| Amber sign | 2–4 seconds | 8–20 seconds | 3.4–4.0 seconds | 0.88 |
| Upper-right tube | 5–9 seconds | 12–30 seconds | 3.2–3.6 seconds | 0.75 |

Each source chooses independently among a single dip, partial recovery followed by a deeper dip, and a brief near-blackout plateau with gradual recovery. The immediately previous pattern cannot repeat for that source. Duration varies within its range and intensity gain varies from 0.92 to 1.0. The ordinary scene never becomes brighter than the original photograph.

Independent due times pass through one safety interlock: only one source fault may run at once, and the next must wait at least 1.2 seconds after the previous event finishes or is cancelled. A conflicting due event is deferred without synchronizing the sources' subsequent random schedules. Actual onset can therefore be later than the nominal range during contention. Held development events also block other sources, with finite retry timers.

Reduced motion, forced colours, manual pause, offscreen and hidden-document suspension, static fallback, shared motion controls and opt-in audio are preserved. Pausing cancels pending and active events. Disabling an unsupported effect leaves the original photo untouched. No additional canvas, filter, scene processing, image asset or dependency was introduced. The rain renderer and Stage 01.1 mobile compatibility fix are byte-for-byte unchanged from Stage 01.2.

## Motion safety

The increased contrast is managed through timing rather than relying on a small affected area. The two dips in a double-dip event are at least 1.344 seconds apart. Each changing keyframe segment lasts at least 576ms; single-dip and blackout patterns contain only one loss/recovery cycle. Combined events cannot overlap and have 1.2 seconds at baseline between them. All keyframes use monotonic easing between their levels, with no overshoot or new rapid flutter.

This intentionally stays below the frequency limit in [W3C's explanation of WCAG 2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold), which accounts for the combined flashing content. No global flash or saturated-red effect is added. The pause control and reduced-motion preference remain additional protections; they are not used as a substitute for limiting flash frequency. This is an implementation assessment, not a formal whole-site accessibility certification or hardware flash-analysis result.

## Verification

- `node qa/hero-lighting.cjs`: 537 checks. Covers geometry, clipping, all three patterns, revised peak limits, reflection synchronization, duration/gain bounds, prevention of immediate pattern repeats, independent timers, overlapping due-event deferral, a 1.2-second shared recovery interval, held events, pause/resume and renderer failure. Four deterministic three-minute schedules check combined events and cancellation.
- `node qa/rain-lifecycle.cjs`: 75 existing lifecycle and mobile rendering checks pass.
- `node qa/stage2-scope.cjs`: 44 comparisons pass. Additional comparisons protect the entire Stage 01.2 HTML, opening stylesheet and rain script, plus unchanged lighting geometry and lifecycle/control code.

Maximum states were inspected through the existing loopback-only `?lighting-test=sign&hold=1` and `?lighting-test=tube&hold=1` URLs on desktop and mobile. Test flags remain ignored on the public hostname. The tube mask was refined after visual inspection; final normal observation used that refinement.

A normal desktop session lasted 77.338 seconds, sampling 42 actual frames. It reached five sign and four tube events and sampled all three patterns for each source, with no sampled overlap. A separate 27.099-second mobile session sampled 19 frames and reached two sign events and one tube event. Lighting returned to baseline and the photograph remained present in the observed frames. The preserved rain continued moving. The screenshot sampling gap between desktop tool calls is retained in the preview timing; these are observations, not a continuous native video or a frame-rate measurement.

Responsive review covered 320 × 760, 375 × 812, 430 × 932, 768 × 1024, 844 × 390, 1440 × 1000 and 1920 × 600 viewports. No horizontal overflow was found, the controls remain 44px targets and the clipped sign and its associated reflections are suppressed together at the short desktop crop. Pausing during a held fault cleared all five mask opacities to zero. Scrolling to the story suspended rain and lighting; returning resumed both. No console errors were observed in the normal session.

Local browser fixtures separately exercised reduced-motion branches, unsupported animation and controller initialization failure. Reduced motion left all mask opacities zero and rain static; unsupported lighting left rain operational; initialization failure hid the unavailable motion control and left static wet glass. The original photograph remained present. These are injected test branches, not actual OS preference changes. Hidden-document transitions are covered through scheduler/lifecycle checks; a real background-tab transition was not separately verified in this iteration.

The published version was checked separately: the new tube path and fault diagnostics were present, rain was running and keyboard pause set both effects to paused with every lighting opacity zero. The three garment photos loaded successfully, and no console errors appeared. Full-page and hero captures were refreshed from this publication.

## Preview refresh and limitations

The existing desktop/mobile hero stills, full-page captures, three lighting-state stills and rain-preview GIF paths are replaced, without accumulating dated screenshot files. Collection and product-detail views remain the approved unchanged version 10 views. GIFs use actual normal-session screenshot frames, not synthetic animation or held development peaks. Desktop playback is about 70.38 seconds from its first sampled frame; mobile is about 27.02 seconds. Desktop stills show a baseline, observed sign dip and observed tube dip; they are selected states, not chronological stages. Native video recording was unavailable. Low-rate sampled GIFs do not establish live animation smoothness, and browser screenshot sizing can differ from configured viewport size.

Physical phones, mobile GPU performance, Safari, screen-reader announcements, actual OS preference switching and a formal flash-analysis tool remain unverified. Responsive browser viewports are not physical mobile verification. The original photo remains independent of optional lighting and the approved mobile canvas safeguards remain unchanged.

## Files modified

Production: `dist/hero-environment.js` only. No HTML, CSS, typography, icon, rain, audio, photograph, collection or later-section changes. Associated checks: `qa/hero-lighting.cjs`, `qa/stage2-scope.cjs`. Documentation: this review, the Stage 01.2 review's historical note, README and screenshot index. Screenshots: existing full-page/hero, lighting-state and sampled GIF paths.
