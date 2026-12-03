## Breaking change: `Carousel`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes). `contentClass`, `indicatorsContentClass` and `indicatorStyleClass` are unchanged.

    **Before**

    ```html
    <p-carousel [value]="products" styleClass="my-carousel"></p-carousel> <p-carousel [value]="products" [styleClass]="myClass"></p-carousel>
    ```

    **After**

    ```html
    <p-carousel [value]="products" class="my-carousel"></p-carousel> <p-carousel [value]="products" [class]="myClass"></p-carousel>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-carousel`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Changed**: `page`, `numVisible` and `numScroll` are now read-only signal inputs and no longer hold the current state. The component used to overwrite these properties while navigating or applying `responsiveOptions`; the current state now lives in `_page`, `_numVisible` and `_numScroll`. `_numVisible` and `_numScroll` follow their inputs until a responsive breakpoint overrides them.

    **Before**

    ```ts
    const currentPage = carousel.page;
    const visible = carousel.numVisible;
    carousel.page = 2;
    ```

    **After**

    ```ts
    const currentPage = carousel._page();
    const visible = carousel._numVisible();
    // Bind the input instead: <p-carousel [page]="page" />
    ```

    Template bindings (`[page]="x"`, `[numVisible]="3"`, `[numScroll]="1"`) are unchanged, and changing `[page]` still animates to that page and emits `onPage`. Programmatic reads depend on which value is wanted, so this is not suited to an automated codemod.

- **Changed**: reading `numScroll` used to return the number of _visible_ items (the getter returned the wrong backing field). `numScroll()` now returns the bound value and `_numScroll()` the effective one. As a consequence, when `responsiveOptions` is set and `numScroll` changes after creation, the default restored above the largest breakpoint is the new `numScroll` instead of `numVisible`.

- **Removed**: `_value` property (the backing field of the `value` input, which is now a signal input; read `value()`), and the `_oldNumScroll`, `animationTimeout`, `translateTimeout` and `_items` properties (dead — `_oldNumScroll` was written but never read, the others were never used).

    **Before**

    ```ts
    const items = carousel._value;
    ```

    **After**

    ```ts
    const items = carousel.value();
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `value`, `responsiveOptions`, `orientation`, `verticalViewPortHeight`, `contentClass`, `indicatorsContentClass`, `indicatorsContentStyle`, `indicatorStyleClass`, `indicatorStyle`, `circular`, `showIndicators`, `showNavigators`, `autoplayInterval`, `prevButtonProps` and `nextButtonProps` are now signal inputs; `_itemTemplate`, `_headerTemplate`, `_footerTemplate`, `_previousIconTemplate` and `_nextIconTemplate` are now `computed()`s; and `prevState`, `defaultNumScroll`, `defaultNumVisible`, `carouselStyle`, `totalShiftedItems`, `isRemainingItemsAdded`, `remainingItems`, `startPos`, `documentResizeListener`, `clonedItemsForStarting`, `clonedItemsForFinishing`, `allowAutoplay`, `interval` and `isCreated` are now `signal()`s. Template bindings are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned. The methods (`step()`, `navForward()`, `navBackward()`, `startAutoplay()`, `stopAutoplay()`, `totalDots()`, `isCircular()`, …) are unchanged.

    **Before**

    ```ts
    const shifted = carousel.totalShiftedItems;
    const autoplay = carousel.allowAutoplay;
    ```

    **After**

    ```ts
    const shifted = carousel.totalShiftedItems();
    const autoplay = carousel.allowAutoplay();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the logic of the `page` setter and of `onChanges()` now runs in `effect()`s, during the component's change detection instead of synchronously while the parent sets the inputs. `id` is assigned when the component is created instead of in `onAfterContentInit()`, the root pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, and the `pTemplate` templates are resolved by `computed()`s. `onChanges()` and `onAfterViewChecked()` were removed from the class; `onAfterContentInit()` and `onAfterContentChecked()` remain.
