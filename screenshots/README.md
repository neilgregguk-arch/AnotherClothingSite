# Current website screenshots

[AFTERHOURS](https://afterhours-night-uniform.zakes.chatgpt.site), refreshed 2 December 2026. Opening and full-page captures show published version 13. Approved collection and product-detail views remain from Stage 02.1 / version 10 because those sections are unchanged. These are real desktop-browser captures, including responsive mobile viewports, not physical phone captures. [Stage 01.4 review](../docs/STAGE_01_4_REVIEW.md).

## Desktop — 1440 × 1000 viewport

- [Full page](desktop/full-page.jpg)
- [Header and hero](desktop/header-and-hero.jpg)
- Electrical typography examples: [baseline](desktop/rain-stage-1.jpg), [letter/group fault](desktop/rain-stage-2.jpg), [word fault](desktop/rain-stage-3.jpg)
- [Sampled rain and typography GIF](desktop/rain-preview.gif)
- Retained collection views: [collection](desktop/collection.jpg), [hoodie](desktop/product-hoodie.jpg), [tee](desktop/product-tee.jpg), [cap](desktop/product-cap.jpg)

![Current opening, desktop](desktop/header-and-hero.jpg)

## Mobile — 375 × 812 viewport

- [Full page](mobile/full-page.jpg)
- [Header and hero](mobile/header-and-hero.jpg)
- Electrical typography examples: [baseline](mobile/rain-stage-1.jpg), [letter/group fault](mobile/rain-stage-2.jpg), [word fault](mobile/rain-stage-3.jpg)
- [Sampled rain and typography GIF](mobile/rain-preview.gif)
- Retained collection views: [collection](mobile/collection.jpg), [hoodie detail](mobile/product-detail.jpg)

The published exports are 1425px wide on desktop and 360px on mobile after scrollbar gutters, from configured 1440px and 375px viewports. Scrollbar inclusion and content width can differ between capture modes. Hero crops are taken directly from the published full-page captures. The bag is empty and optional sound is off. No styling was changed for capture.

## Motion previews

Stable rain-preview filenames now demonstrate rain and electrical typography from the matching local Stage 01.4 build. Desktop uses 15 actual viewport screenshots of a development-triggered word event, at 800px width, spanning about 6.42 seconds. It shows a normal animated fault and recovery, not a held state. Sampling intervals are preserved with a 300ms final frame hold. Mobile uses 20 actual normal-session screenshots spanning 28.111 seconds, at 360px preview width; playback spans about 28.07 seconds after the first frame. No generated or interpolated frames were substituted.

The longer normal desktop observation lasted 71.067 seconds and sampled four events covering every target size and recovery pattern. Mobile reached two faults. Stills are selected baseline, letter/group and word examples rather than chronological stages; the desktop word still comes from the development-triggered viewport sequence. Hero and full-page captures come from the live publication. Photograph lighting masks no longer exist.

The browser had no native video recorder. These low-rate sampled GIFs show state changes; they do not measure live smoothness or rendering performance. The stable filenames avoid adding an archive of superseded effects. See the review for tests and limitations.

## Refresh policy

Replace stable paths when their views change. Keep only current screenshots and explicitly retained approved views, without accumulating dated revisions. Git retains earlier image versions in commit history; stable filenames organize the working tree but do not cap historical repository size.
