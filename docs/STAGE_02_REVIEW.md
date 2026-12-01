# Stage 02 — The Laundrette

## Creative decisions

The collection now feels like entering the laundrette seen in the opening. Aged paper (#D8CFB8), washed ink (#22231F) and restrained teal (#304C43) replace the repetitive dark grid. The transition is simply the collection's own paper edge; nothing was added to or changed in the hero. A low-opacity static paper grain provides material character without scratches, stains, torn edges or animated effects.

The Laundrette is an unmasked, condensed Barlow heading. It relates to the campaign's authority without repeating its weathered title treatment. Last Bus Home uses considered italic serif type; DM Sans handles supporting copy, prices, colours, controls and disclosures. Only existing campaign/product language is used, with functional image labels and accurate concept disclosures.

The desktop composition gives the hoodie a substantial left-hand portrait. A smaller tee photograph begins lower on the right; the wider cap photograph sits below and reaches left. Information stays attached to each image. The empty area beneath the flagship is deliberate magazine space, not another card or decorative panel. On mobile, the hoodie spans the available width, the tee is inset on the left and the landscape cap sits to the right. Proportions and rhythm vary; the products do not become three identical cards.

## Photography and garment consistency

Seven original photographs were created with the **built-in image generation tool**, not stock imagery or vector substitutes. The existing laundrette photograph guided the first hoodie campaign image. Subsequent garment views used earlier generated photographs as references. All selected images were visually reviewed before integration.

| Asset family in `dist/assets/garments/` | View | Consistency checked |
| --- | --- | --- |
| hoodie-campaign | Worn, rear view inside laundrette | Washed charcoal, oversized hood, dropped shoulders, cream upper-back embroidery; relates to the opening figure |
| hoodie-front | Front on hanger | Same charcoal wash, pullover silhouette, ribbing; kangaroo pocket, tonal cords and restrained copper chest embroidery |
| hoodie-detail | Chest fabric/embroidery | Charcoal knit, drawcord, washed seams, copper lettering |
| tee-front | Front on folding counter | Faded stone, relaxed construction, distressed AFTERHOURS / 02:17 / LAST BUS HOME graphic |
| tee-detail | Print/jersey close-up | Same graphic hierarchy, stone colour, cracked ink and crew collar |
| cap-campaign | Three-quarter front | Soft charcoal six-panel twill, curved bill, copper embroidery, seam and stitch rows |
| cap-detail | Front embroidery/twill close-up | Same lettering, thread shade, crown and bill construction |

The vintage cream tile, steel counters, fluorescent teal, restrained amber and photographic grain connect all views. No unrelated fashion brands were introduced. The photographs are generated concept interpretations, not manufacturing references or proof of a real product; small fabric/fold/lighting variations remain. Unseen rear constructions were not invented merely to increase gallery counts.

Each photograph has 160px, 480px and 1024px-wide WebP variants. All **21 files total 1,188,552 bytes**: 984,188 bytes for large views, 184,254 for medium views and 20,110 for thumbnails. No individual file exceeds 232KB. The repository excludes full-size generation PNGs. [Exact prompts](STAGE_02_IMAGE_PROMPTS.md) and [asset dimensions/provenance/sizes](STAGE_02_ASSETS.json) are retained for future work.

Final runtime assets are saved in `dist/assets/garments/` in this repository (local checkout: `C:/Users/NGregg/Documents/Codex/2026-12-01/been/work/another-clothing-site/`). Original PNGs remain in the local generation library; web assets do not depend on that location.

## Product exploration and shopping

Each whole product presentation is a clearly named native button. Name, colour, original price and an underlined View piece invitation remain visible. Fine-pointer hover loads a secondary photograph only on demand and performs a short opacity change. The original stays visible until the alternate loads. Essential information and selection never depend on hover.

The native product dialog pairs a large photographic area with a clean information page. All views have labelled thumbnail buttons, selected states, descriptive alt text and a live change announcement. Left/right arrows and Home/End work within image navigation. Changing a view updates the same image node and retains control focus. Touchscreen users have all views through ordinary buttons.

Product names, £85 / £38 / £28 prices, colours, descriptions, conceptual material details, size ranges and product IDs are preserved. Clothing still requires a selected size; the cap selects One size automatically. Add-to-bag merging, totals, removal and the existing localStorage key/schema are unchanged. Native Escape-to-close and focus containment are retained; an explicit close handler restores focus to the selected product button.

Filters are removed from the visible collection. Product category data and `renderProducts(filter)` remain available for restoring filters when the catalogue expands; default rendering shows all three products.

## Responsive and accessibility checks

Real-browser local review covered **320 × 760, 375 × 812, 430 × 932, 768 × 1024, 1024 × 768, 1440 × 1000, 1920 × 1080 and 844 × 390 landscape**. All three primary photographs loaded at each size. No page or dialog horizontal overflow was observed. All hoodie dialog buttons measured at least 44 × 44 CSS pixels. Escape returned focus to the hoodie trigger at every size.

The complete mobile image set—three hoodie views, two tee views and two cap views—was exercised. Selected states and alt/caption changes matched each loaded image. Opening with Enter, gallery arrow navigation, Shift-Tab remaining inside the modal, visible keyboard focus, size feedback, Escape and restoration were checked. The smallest viewport was retested after final label refinement: selecting M brought the size controls into view; Add remained reachable, with Close pinned to the top. Mobile uses one native dialog scroll area rather than independently scrolling gallery/information panes.

Representative text contrast calculations: ink on paper **10.19:1**, secondary disclosure **5.73:1**, gallery labels **7.18:1**, description **7.65:1** and the add button **7.96:1**. Focus states use a strong teal outline. Primary-photo and gallery backgrounds provide light alt text if an image cannot display; product names/prices/controls remain real HTML. Alternate-photo errors do not cover the primary image.

Reduced-motion CSS disables the new transition, supported by the existing global motion rule. No animation loop was introduced. OS-level media preference and screen-reader behaviour were not tested on hardware.

## Bag regression and existing application

Local regression exercised hoodie M × 1, tee S × 2 and cap One size × 1. Reload retained quantities, colours/sizes and the **£189** subtotal. Removing the three lines restored zero items and £0. Missing-size validation prevented an unselected hoodie addition. The test bag was emptied afterwards.

The original bag persistence, bag dialog, payphone, toast and opt-in ambient audio code from `saveBag()` onward is unchanged. Product data is unchanged. The approved header CSS, opening CSS, base CSS, rain CSS/JS, hero photograph and SVG wordmark match the preceding commit (source text comparison normalises line endings). Header/hero markup, story, ticket, closing section, footer and unrelated dialogs are unchanged. The small-print image disclosure alone was corrected to describe generated garment photographs accurately.

`node qa/stage2-scope.cjs`: **12 scope/asset checks passed** (uses the Git checkout and preceding commit as its reference). `node qa/rain-lifecycle.cjs`: **72 existing rain lifecycle/recovery assertions passed**. Application syntax and Git whitespace checks passed.

## Performance and compatibility

Collection photos use responsive srcset/sizes, native lazy loading, async decoding and declared dimensions/aspect ratios. Detail imagery is created only when a product opens; small thumbnails avoid downloading large photographs for navigation. Hover alternatives are loaded on demand for fine pointers. There are no new runtime dependencies, JS animation loops, CSS photo filters, transformed compositing layers or backdrop blur. Static SVG paper texture belongs only to the collection. The normal canvas compositing and small-screen memory limits from Stage 01.1 are untouched.

## Publication and screenshots

Published **version 8**, source `e3019bc9c01c7d7c6a6ea4184c5ca4f58b853246`. The publication initially served the preceding collection while finalising. After it updated, the literal public URL was verified with the new heading and all generated photos; no application workaround was needed.

All eight new/replaced captures come from the current public website: desktop/mobile full page, desktop/mobile collection, three desktop product dialogs, and mobile product detail. Browser viewports are 1440 × 1000 and 375 × 812. Collection images are exact crops of full-page captures; dialog screenshots show the viewport. Existing approved header/hero screenshots, rain-stage stills and sampled recordings are retained unchanged.

Published checks confirmed all primary images, front/detail gallery changes for all garments, mobile size selection, Escape/focus restoration, no horizontal overflow and no console errors. Rain remained active with 22/10 droplets on desktop/mobile. No public bag items were added by these publication checks.

## Files

Created: `dist/collection.css`; `dist/assets/paper-grain.svg`; 21 WebP files under `dist/assets/garments/`; `qa/stage2-scope.cjs`; this review, image prompts and asset manifest; six dedicated collection/product screenshots.

Modified: `dist/index.html` (collection, stylesheet link, product close label and image disclosure); `dist/app.js` (removed inline vector garments, photographic presentation/gallery and product close restoration); `serve.cjs` (WebP MIME type); root README; screenshots README; the two canonical full-page screenshots.

Removed: the obsolete inline garment illustration generator and visible filter markup. No approved hero/rain asset, source style or recording was removed.

## Limits

No physical mobile device was available for Stage 02. The user reported Stage 01.1 appeared to solve the earlier physical-device issue, and that fix is preserved. Viewport checks do not reproduce phone GPU/decoder behaviour, actual touch gestures, memory pressure or browser address-bar changes. Safari, physical devices and screen readers remain unverified. Generated garment photographs are fictional concepts with possible minor generative inconsistencies; they are not technical production packs. No checkout, inventory, shipping, reviews or commercial promises were added.
