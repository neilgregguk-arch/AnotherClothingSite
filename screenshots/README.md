# Current website screenshots

[AFTERHOURS](https://afterhours-night-uniform.zakes.chatgpt.site), refreshed 2 December 2026. Opening and full-page captures show published version 12. Approved collection and product-detail views remain from Stage 02.1 / version 10 because those sections are unchanged. These are real desktop-browser captures, including responsive mobile viewports, not physical phone captures. [Stage 01.3 review](../docs/STAGE_01_3_REVIEW.md).

## Desktop — 1440 × 1000 viewport

- [Full page](desktop/full-page.jpg)
- [Header and hero](desktop/header-and-hero.jpg)
- Observed lighting stages: [baseline](desktop/rain-stage-1.jpg), [sign event](desktop/rain-stage-2.jpg), [tube event](desktop/rain-stage-3.jpg)
- [Sampled rain and lighting GIF](desktop/rain-preview.gif)
- Retained collection views: [collection](desktop/collection.jpg), [hoodie](desktop/product-hoodie.jpg), [tee](desktop/product-tee.jpg), [cap](desktop/product-cap.jpg)

![Current opening, desktop](desktop/header-and-hero.jpg)

## Mobile — 375 × 812 viewport

- [Full page](mobile/full-page.jpg)
- [Header and hero](mobile/header-and-hero.jpg)
- Observed lighting stages: [baseline](mobile/rain-stage-1.jpg), [sign event](mobile/rain-stage-2.jpg), [tube event](mobile/rain-stage-3.jpg)
- [Sampled rain and lighting GIF](mobile/rain-preview.gif)
- Retained collection views: [collection](mobile/collection.jpg), [hoodie detail](mobile/product-detail.jpg)

The published mobile full-page export is 375px wide; scrollbar inclusion and content width can differ between viewport and full-page capture modes. Hero crops are taken directly from the published full-page captures. The bag is empty and optional sound is off. No styling was changed for capture.

## Motion previews

Stable rain-preview filenames now demonstrate rain and environmental lighting from the matching local Stage 01.3 build. Desktop uses 42 actual screenshots during a 77.338-second browser session, at 800px preview width. Mobile uses 19 screenshots during 27.099 seconds, at 360px width. GIF playback spans approximately 70.38 and 27.02 seconds after the first captured frame. Actual sampling intervals are preserved, including the desktop gap between tool calls. Stills are selected observed baseline, sign and tube states rather than chronological stages, and are not held test states. No generated frames were substituted.

The browser had no native video recorder. These sampled GIFs show changing water and lighting states; their low frame rate does not demonstrate live smoothness or measure rendering performance. Five sign and four tube events occurred during desktop observation, with all three patterns sampled for each source. Mobile observation reached two sign events and one tube event. See the review for tests and limitations.

## Refresh policy

Replace stable paths when their views change. Keep only current screenshots and explicitly retained approved views, without accumulating dated revisions. Git retains earlier image versions in commit history; stable filenames organize the working tree but do not cap historical repository size.
