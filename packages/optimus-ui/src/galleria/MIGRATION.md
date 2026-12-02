## Breaking change: `Galleria`

- **Removed**: `showTransitionOptions` and `hideTransitionOptions` inputs (deprecated since v21.0.0 and never read; the show/hide animation is driven by `motionOptions` and `maskMotionOptions`).

  **Before**
  ```html
  <p-galleria [value]="images" [fullScreen]="true" showTransitionOptions="150ms" [hideTransitionOptions]="hideOptions"></p-galleria>
  ```

  **After**
  ```html
  <p-galleria [value]="images" [fullScreen]="true"></p-galleria>
  ```

  Removing the bindings is automated by the `remove-dead-inputs` migration (`ng update`), which now covers `p-galleria`. Programmatic reads or writes of these properties are reported for manual review instead of being rewritten.

- **Removed**: `$pcGalleria` property on `Galleria`, `GalleriaContent` and `GalleriaItemSlot` (dead — nothing in the library read it; on the building blocks it duplicated `galleria`, and on `Galleria` itself it only exposed an enclosing `Galleria`, both injected through the private `GALLERIA_INSTANCE` token, which was removed with it).

  **Before**
  ```ts
  const parent = galleriaContent.$pcGalleria;
  ```

  **After**
  ```ts
  const parent = galleriaContent.galleria;
  ```

  `GalleriaContent`, `GalleriaItemSlot`, `GalleriaItem` and `GalleriaThumbnails` already expose their `Galleria` as `galleria`. On `Galleria` itself there is no replacement: delete the usage. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `fullScreen` input, `handleFullscreenChange()` method and `styleClass` property on `GalleriaContent` (dead — `fullScreen` was bound by `Galleria` and written by a `document:fullscreenchange` listener but never read, the fullscreen state being read from `galleria.fullScreen`; `styleClass` was never assigned nor read). The `document:fullscreenchange` listener is gone with them.

  **Before**
  ```ts
  const fullScreen = galleriaContent.fullScreen;
  ```

  **After**
  ```ts
  const fullScreen = galleriaContent.galleria.fullScreen();
  ```

  Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `leftButtonFocused` and `rightButtonFocused` properties and the `onButtonFocus()` / `onButtonBlur()` methods on `GalleriaItem` (dead — the two flags were written on focus and blur of the item navigators but never read by the component, its template or its styles; the `focus`/`blur` listeners that called the methods are gone from the template too).

  **Before**
  ```ts
  const focused = galleriaItem.leftButtonFocused;
  ```

  **After**

  Delete the usage; `GalleriaItem` no longer tracks the focused navigator. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `index` and `page` properties and the `getTabIndex()` method on `GalleriaThumbnails` (dead — the two properties were never assigned nor read, and nothing in the library called the method).

  **Before**
  ```ts
  const tabIndex = galleriaThumbnails.getTabIndex(index);
  ```

  **After**
  ```ts
  const tabIndex = galleriaThumbnails.isItemActive(index) ? 0 : null;
  ```

  Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `startPos` property and the `onTouchStart()`, `onTouchEnd()` and `changePageOnTouch()` methods on `GalleriaThumbnails` (dead — `onTouchEnd()` was never bound in the template, so the swipe navigation it implemented never ran and the start position recorded by `onTouchStart()` was never read; the `touchstart` listener is gone from the template too). `onTouchMove()` is still bound.

  **Before**
  ```ts
  galleriaThumbnails.changePageOnTouch(event, diff);
  ```

  **After**
  ```ts
  diff < 0 ? galleriaThumbnails.navForward(event) : galleriaThumbnails.navBackward(event);
  ```

  Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `getContentTemplate()` method on `GalleriaItemSlot`. It assigned `contentTemplate` and `context`, which are now `computed()`s that resolve themselves.

  **Before**
  ```ts
  slot.getContentTemplate();
  const template = slot.contentTemplate;
  ```

  **After**
  ```ts
  const template = slot.contentTemplate();
  ```

  Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `activeIndex` and the `activeIndexChange` output, and `visible` and the `visibleChange` output, are now single `model()`s. Template bindings (`[activeIndex]`, `(activeIndexChange)`, `[(activeIndex)]`, `[visible]`, `(visibleChange)`, `[(visible)]`) are unchanged, but the `_activeIndex` and `_visible` backing fields are gone, both are read with a call and written with `.set()`, and `activeIndexChange` / `visibleChange` are no longer class members: they cannot be emitted by hand, and a programmatic `galleria.visibleChange.subscribe(...)` becomes `galleria.visible.subscribe(...)`.

  **Before**
  ```ts
  if (!galleria.visible) {
      galleria.visible = true;
  }
  galleria.activeIndex = 2;
  ```

  **After**
  ```ts
  if (!galleria.visible()) {
      galleria.visible.set(true);
  }
  galleria.activeIndex.set(2);
  ```

  Three behaviours follow from the conversion:

  - `visibleChange` fires on every write to `visible` and only when the value actually changes, so `onMaskHide()` on a galleria that is already hidden no longer emits `visibleChange`, and a programmatic `galleria.visible.set(true)` now emits it.
  - `activeIndexChange` likewise fires on a programmatic `galleria.activeIndex.set(...)`, where assigning the property used to be silent.
  - `maskVisible`, `renderMask` and `renderContent` are now `linkedSignal()`s derived from `visible`, where the `visible` setter used to assign them. They hold the same values, and can still be written with `.set()`.

- **Changed**: `numVisibleLimit` is now a `computed()`: it is the number of items whenever `value` holds fewer items than `numVisible`, and `0` otherwise. It used to be recomputed in `ngOnChanges` and reset to `0` by any input change that did not include `value`, so changing an unrelated input (`activeIndex`, `showIndicators`, …) on a galleria with fewer items than `numVisible` dropped the limit until `value` changed again; it no longer does. It also follows `numVisible` now, and can no longer be assigned.

- **Changed**: every remaining input of `Galleria` (`fullScreen`, `id`, `value`, `numVisible`, `responsiveOptions`, `showItemNavigators`, `showThumbnailNavigators`, `showItemNavigatorsOnHover`, `changeItemOnIndicatorHover`, `circular`, `autoPlay`, `shouldStopAutoplayByClick`, `transitionInterval`, `showThumbnails`, `thumbnailsPosition`, `verticalThumbnailViewPortHeight`, `showIndicators`, `showIndicatorsOnItem`, `indicatorsPosition`, `baseZIndex`, `maskClass`, `containerClass`, `containerStyle`) is now a signal input, `mask` is now a `signal()`, and `headerFacet`, `footerFacet`, `indicatorFacet`, `captionFacet`, `closeIconTemplate`, `previousThumbnailIconTemplate`, `nextThumbnailIconTemplate`, `itemPreviousIconTemplate`, `itemNextIconTemplate`, `itemTemplate` and `thumbnailTemplate` are now `computed()`s. Template bindings (`[value]="images"`, `[numVisible]="5"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the signal inputs can no longer be assigned.

  **Before**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.galleria.fullScreen ? 'is-fullscreen' : 'is-inline' }) };
  const images = galleria.value;
  ```

  **After**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.galleria.fullScreen() ? 'is-fullscreen' : 'is-inline' }) };
  const images = galleria.value();
  ```

  Reads on a `Galleria` instance (`.value` → `.value()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: `mask` was declared without a default and typed as always defined; as a `signal()` it is typed `HTMLElement | undefined`, which is what it already held at runtime before the fullscreen content entered.

- **Changed**: the internal building blocks follow the same conversion. Their selectors and template bindings are unchanged, but from code:

  - `GalleriaContent`: `value` and `numVisible` are signal inputs, `activeIndex` is a `model()` (the component still writes it while the slideshow runs), `slideShowActive` and `interval` are `signal()`s, and `shouldRenderFooter` and `isVertical` are `computed()`s. `id` is still a plain string resolved once at creation. The `_activeIndex` backing field is gone.
  - `GalleriaItemSlot`: `templates`, `index`, `item` and `type` are signal inputs, and `shouldRender`, `contentTemplate` and `context` are `computed()`s. The `_item` backing field is gone.
  - `GalleriaItem`: `id`, `circular`, `value`, `showItemNavigators`, `showIndicators`, `slideShowActive`, `changeItemOnIndicatorHover`, `autoPlay`, `templates`, `indicatorFacet`, `captionFacet` and `activeIndex` are signal inputs, and `activeItem`, `isNavForwardDisabled` and `isNavBackwardDisabled` are `computed()`s. The `_activeIndex` backing field is gone.
  - `GalleriaThumbnails`: `containerId`, `value`, `isVertical`, `slideShowActive`, `circular`, `responsiveOptions`, `contentHeight`, `showThumbnailNavigators`, `templates` and `numVisible` are signal inputs, `activeIndex` is a `model()` (the component still writes it when a thumbnail is clicked), `d_numVisible` is a `linkedSignal()` that resets to `numVisible` and is still overridden by the responsive options, `startPos`, `thumbnailsStyle`, `sortedResponsiveOptions`, `totalShiftedItems`, `documentResizeListener`, `_oldNumVisible` and `_oldactiveIndex` are `signal()`s, and `getTotalPageNumber`, `getMedianItemIndex`, `isNavBackwardDisabled`, `isNavForwardDisabled`, `firstItemAciveIndex` and `lastItemActiveIndex` are `computed()`s. The `_numVisible` and `_activeIndex` backing fields are gone: read `numVisible()` and `activeIndex()`.

  As a side effect of the two `model()`s, `div[pGalleriaContent]` and `div[pGalleriaThumbnails]` now have an `activeIndexChange` output and accept `[(activeIndex)]`; this is a consequence of the conversion, not a supported feature.

- **Changed**: lifecycle hook overrides were removed from the classes (the no-op hooks inherited from `BaseComponent` remain callable):

  - `Galleria.onAfterContentInit()` — the `pTemplate` templates are resolved by `computed()`s, so they now follow templates added or removed after content init.
  - `Galleria.onChanges()` — replaced by the `numVisibleLimit` `computed()` described above.
  - `GalleriaContent.onDoCheck()` — it diffed the parent `Galleria` with a `KeyValueDiffer` on every change detection to mark the content for check; every member of `Galleria` that the templates read is a signal now, so the views are notified directly.
  - `GalleriaItemSlot.onAfterContentInit()` — replaced by the `contentTemplate` and `context` `computed()`s, which also follow later changes of `templates`, `type`, `index` and `item`. Every slot now resolves its template the same way: the `pTemplate` of its type when there is one, the matching `#template` otherwise. Three rendering fixes follow:
    - on a galleria that declares at least one `pTemplate`, the main item and a `#caption` template used to stay on the first item they were rendered with when `activeIndex` changed; they now follow the active item;
    - a `#header` template on a galleria without any `pTemplate` used to render the item template in the header; it now renders the header template;
    - a `#header`, `#footer` or `#indicator` template on a galleria that also declares a `pTemplate` of another type used to render nothing; it is now rendered.
  - `GalleriaItem.onChanges()` — the slideshow is started or stopped from an `effect()` on `autoPlay`. It still runs once on creation (stopping the slideshow when `autoPlay` is `false`), but it runs when the effect is flushed during change detection rather than synchronously while the inputs are being set.
  - `GalleriaThumbnails.onAfterContentChecked()` — the thumbnail strip is shifted from an `effect()` on `d_numVisible`, `activeIndex` and the items container, which runs when one of them changes instead of comparing them on every change detection. `_oldNumVisible` and `_oldactiveIndex` are no longer written when the inputs are set: the effect writes them once the shift is applied, and `onItemClick()` writes `_oldactiveIndex` so that the shift it applied itself is kept.
  - `GalleriaThumbnails.onAfterViewInit()` — the responsive `numVisible` is computed from `afterNextRender()`.
  - `onAfterViewChecked()` on `Galleria`, `GalleriaContent`, `GalleriaItem` and `GalleriaThumbnails` — the host pass-through attributes are refreshed from `afterEveryRender()`.

  `afterNextRender()` and `afterEveryRender()` callbacks do not run during server-side rendering, so the `pt` host attributes are no longer part of the server-rendered HTML and are applied in the browser.

## Fixes shipped with the migration

- `containerClass` was a documented input that nothing read; it is now applied to the galleria content element, next to the component classes, as `containerStyle` is.
- The slideshow interval started by `autoPlay` was never cleared when the content was destroyed (closing a fullscreen galleria, emptying `value`, destroying the component), so it kept firing on a destroyed view; `GalleriaContent` now clears it in `onDestroy()`.
