# Stage 01.1 — Mobile rendering stability

## Status and root-cause confidence

A compatibility patch is published. **The physical-device bug is not yet confirmed resolved.** No physical phone, Android GPU trace or remote device debugging session was available. The original black-photo failure did not reproduce in the available desktop Chromium browser, even at a mobile viewport. Edge and Chrome on a phone can share Chromium rendering paths; agreement between them does not identify a specific failing operation.

The leading suspect is the original transparent `desynchronized: true` canvas beneath DOM text, interacting with device-specific Chromium compositing. [Chrome's own explanation](https://developer.chrome.com/blog/desynchronized) describes bypassing normal compositing and restrictions for translucent canvases beneath other DOM content. An official [Chromium report](https://issues.chromium.org/issues/450752884) also describes black rendering with alpha plus desynchronisation. These support a hypothesis, not proof that the same driver/browser defect caused this incident.

The original draw code cleared a transparent surface and never intentionally filled the hero black. The photograph already belongs to an independent CSS layer; rain neither owns nor replaces it. Missing exception/context-loss recovery and unnecessary resize allocations were confirmed resilience gaps.

## Controlled isolation before permanent edits

Each variant changed one input against the original Stage 01 code. Separate real-browser screenshots were inspected at 375 × 812; the photograph was visible in every case. These were initial-render isolation checks, not physical-device experiments or 30-second runs for every variant.

| Variant | Sole changed input | Observation / inference |
| --- | --- | --- |
| Original baseline | None | Failure did not reproduce here |
| Rain disabled | Rain script omitted; entire rain layer hidden | Photograph visible without rain |
| Normal context | Removed only the desynchronised context option | Photograph and rain visible |
| No photo filter | `filter: none` on photograph | Visible; no local evidence implicating filtering |
| No paint containment | Rain `contain: none` | Visible; containment not implicated here |
| No hero isolation | `isolation: auto` | Visible; original explicit z-order remained sound |
| Lower buffers | DPR 1 / 650k cap only | Visible; browser DPR was already 1, so this did **not** exercise a memory reduction. Separate DPR-3 lifecycle tests verified allocation limits |

Photo filters, paint containment, isolation and z-index ordering were deliberately retained. Applying all these CSS removals together would mask the cause and alter the approved campaign.

## Patch

- Request `{ alpha: true, desynchronized: false }`. Where context attributes are exposed, reject an opaque or still-desynchronised context and use static fallback.
- Keep animated rain enabled on supported phones. Moving droplets, trails, contours, refraction, counts, colours and speeds are unchanged.
- Apply DPR ≤ 1 and ≤ 650,000 pixels per full-scene buffer at widths ≤ 1024px or with a coarse primary pointer, covering landscape phones as well. Large fine-pointer desktop views retain DPR ≤ 1.5 and the 2.4M pixel budget.
- Keep the three scene buffers: visible water, cached stationary beads and cached refracted photograph. Caching avoids repeatedly rebuilding the stationary layer. Reducing their mobile resolution is the smaller compatibility change. At 375 × 812 on a DPR-3 device, their combined raw RGBA storage falls from roughly 7.8 MiB to 3.5 MiB. The mobile worst-case combined budget is about 7.4 MiB instead of 27.5 MiB. These estimates exclude browser/GPU copies, decoded photography and small sprite buffers.
- Skip resizing when CSS bounds and effective DPR are unchanged. Cancel active rendering before a real resize, coalesce resize notifications, and restart one frame loop afterwards. Window resize also covers DPR/orientation changes.
- Guard initialisation, image loading, resize, drawing and lifecycle callbacks. Handle missing/unsuitable contexts, unsupported Path2D, drawing exceptions and canvas context loss.
- On failure, hide the canvas with an explicit CSS rule, cancel frame/resize work, disconnect observers, release backing buffers and show the existing static wet-glass SVG. Subsequent events cannot restart a failed renderer. The CSS photograph remains independent throughout.
- Preserve static reduced-motion rendering, manual pause, offscreen/hidden suspension and pointer-transparent layering. No new dependencies.

This cannot promise recovery from arbitrary browser-wide GPU/process failure or an undetectable compositor defect. The change removes the suspect low-latency path and makes detectable optional-renderer failures fail safely.

## Local verification

Normal mobile reload: photograph visible and rain running at **2.48, 10.05 and 30.06 seconds** after initial browser readiness. Desktop: **2.70, 10.68 and 30.74 seconds**. These are actual capture times; screenshots are sampled evidence, not continuous video or a performance benchmark.

Pause/resume, scroll to story and return, 375 × 812 portrait → 844 × 390 landscape → portrait, live resizing and desktop composition were checked. No horizontal overflow or console errors were observed. Landscape hero remained 440px high with its approved layout.

Local test-only source fixtures independently forced: unavailable main context, an exception on the first animation frame, and a dispatched context-loss event. Each showed the photograph with static wet glass and a hidden canvas. A reduced-motion fixture showed static canvas water with its control hidden. These fixtures were served only by the scratch QA server and were **not deployed**.

**72 dependency-free lifecycle assertions pass.** They exercise the real renderer with stubbed Canvas/DOM: explicit alpha/normal compositing, rejected opaque/desynchronised contexts, initial and changed reduced motion, legacy media listeners, hidden/offscreen/pause lifecycle, repeated-size deduplication, actual resize, DPR-3/mobile/tablet/landscape/coarse-pointer budgets, image/context/Path2D failures, drawing/resize exceptions, context loss, buffer release and no restart after failure. Run `node qa/rain-lifecycle.cjs`.

## Published verification

Version 7 was deployed from source `d0e52d2bc6cf1cd8cc44e996c0dc44b408cd7205`.

In the same real desktop browser with a 375 × 812 viewport, photograph and rain remained visible at **3.07, 10.53 and 30.37 seconds** after navigation. Desktop at 1440 × 1000: **3.05, 11.02 and 31.02 seconds**. The first live capture landed just after three seconds rather than exactly two. The expected 10/22 moving droplets were running, with no console errors.

Published pause/resume, offscreen suspension and return, landscape resizing and portrait restoration passed. All four canonical screenshots now come from this publication. Stable animation-stage stills and sampled GIFs were refreshed from the matching local build; desktop has 23 frames over approximately 29.4 seconds and mobile 25 over 30.1 seconds. They are not native video recordings.

## Scope and files

Runtime changes: `dist/rain.js`, `dist/rain.css` only. Test change: `qa/rain-lifecycle.cjs`. Documentation: root README, screenshots README and this report. Replaced the four canonical JPGs, six animation-stage JPGs and two GIFs at their existing paths. No new runtime assets or dependencies; no design assets removed.

Byte comparisons against Stage 01 passed for `dist/index.html`, `dist/opening.css`, `dist/header.css`, `dist/style.css` and `dist/app.js`. Consequently the wordmark, header/navigation, hero copy and composition, mobile framing, audio and unrelated sections are unchanged.

## Remaining physical acceptance

The available browser changes viewport size; it does not reproduce an Android graphics driver, high-DPR phone GPU, physical orientation events, browser address-bar behaviour or memory pressure. OS-level reduced-motion and genuine resource exhaustion were not available; fixtures/unit tests verify recovery code, not those physical conditions.

On the originally affected phone, reload the current publication in both Chrome and Edge and confirm the photograph at arrival, 2, 10 and 30 seconds, with rain enabled; then pause/resume, scroll away/back and rotate. Repeat with the OS reduced-motion setting. If the photograph still disappears, device model, OS version and browser versions plus remote debugging would be needed to isolate the remaining hardware-specific path. **Physical-device confirmation remains the acceptance gate.**
