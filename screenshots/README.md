# Current website screenshots

Desktop and mobile captures for Stage 01.1 of [AFTERHOURS](https://afterhours-night-uniform.zakes.chatgpt.site), refreshed on 1 December 2026. The four main captures show published version 7. Animation stages and sampled GIFs show the matching local build in a real browser. These are desktop-browser viewports, not physical mobile-device captures. See [the diagnostic report](../docs/STAGE_01_1_DIAGNOSTIC.md).

Browser viewports: desktop 1440 × 1000 CSS pixels; mobile 375 × 812 CSS pixels. The bag is empty, all products are visible and optional sound is off. Captures exclude browser chrome and scrollbars. Hero views are exact crops of full-page captures; no page styling was changed for capture.

## Desktop

- [Header and hero](desktop/header-and-hero.jpg)
- [Full page](desktop/full-page.jpg)
- Rain stages: [arrival](desktop/rain-stage-1.jpg), [middle](desktop/rain-stage-2.jpg), [later](desktop/rain-stage-3.jpg)
- [Sampled rain preview](desktop/rain-preview.gif)

![Current desktop header and hero](desktop/header-and-hero.jpg)

## Mobile

- [Header and hero](mobile/header-and-hero.jpg)
- [Full page](mobile/full-page.jpg)
- Rain stages: [arrival](mobile/rain-stage-1.jpg), [middle](mobile/rain-stage-2.jpg), [later](mobile/rain-stage-3.jpg)
- [Sampled rain preview](mobile/rain-preview.gif)

![Current mobile header and hero](mobile/header-and-hero.jpg)

## Motion capture and limits

The browser exposes screenshots but no native video-recording capability. The GIFs therefore use real screenshots sampled over continuous sessions, rather than a native WebM/video recording. Desktop: 23 frames spanning approximately 29.4 seconds, downscaled to 800px width. Mobile: 25 frames spanning approximately 30.1 seconds, downscaled to 360px width. Frame delays preserve observed sampling intervals. These low-frame-rate previews demonstrate changing bead positions and trails; they do not represent live animation smoothness or measure its frame rate. The renderer targets 30 fps. No generated or simulated recording frames were substituted.

## Refresh policy

Keep only the current screenshot set in this directory. Refresh the same four main filenames, three stable rain-stage filenames per viewport, and the two preview GIFs. Remove views that become obsolete; do not accumulate dated folders or extra revisions. The stage files are the explicitly requested animation phases, not a screenshot archive. Use JPEG for photographic stills to keep file sizes modest.

Replacing or deleting a tracked image removes it from the current branch's file listing, but Git retains its earlier versions in commit history. This policy keeps the working tree tidy; it does not cap the repository's historical size. If screenshot history becomes large, future captures can instead be stored outside Git as downloadable artifacts. Rewriting existing history would be a separate, explicitly agreed operation.
