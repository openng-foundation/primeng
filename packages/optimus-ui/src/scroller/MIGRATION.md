## Breaking change: `Scroller`

- **Changed**: every input (`id`, `style`, `styleClass`, `tabindex`, `items`, `itemSize`, `scrollHeight`, `scrollWidth`, `orientation`, `step`, `delay`, `resizeDelay`, `appendOnly`, `inline`, `lazy`, `disabled`, `loaderDisabled`, `columns`, `showSpacer`, `showLoader`, `numToleratedItems`, `loading`, `autoSize`, `trackBy`, `options` and `hostName`) is now a signal input. Template bindings are unchanged. From code, an input can no longer be assigned, and reading it returns only what was bound to that input: it no longer includes a value supplied through `options`. The value the scroller actually uses is the matching underscore member, which is now a writable `linkedSignal()` (`_items()`, `_itemSize()`, `_lazy()`, …).

    **Before**

    ```ts
    const size = scroller.itemSize; // also reflected `options.itemSize`
    scroller.lazy = true;
    const rows = scroller._items;
    ```

    **After**

    ```ts
    const size = scroller._itemSize();
    scroller._lazy.set(true);
    const rows = scroller._items();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: how an input and the same key of `options` combine. Both used to write one backing field, so the result depended on the order in which Angular applied the two bindings. Now whichever of the two changed last wins, `options` wins when both arrive in the same change detection pass (including the first one), and an `options` object that does not carry a key leaves that value as it is.

    **Before**

    ```html
    <!-- which itemSize applied depended on the order of the attributes -->
    <p-scroller [options]="{ itemSize: 30 }" [itemSize]="50" />
    ```

    **After**

    ```html
    <!-- 30 on the first render; a later change of [itemSize] takes over until options changes again -->
    <p-scroller [options]="{ itemSize: 30 }" [itemSize]="50" />
    ```

    Bind each value in one place to avoid depending on this. It cannot be detected reliably, so it is not suited to an automated codemod.

- **Changed**: the internal state members are now `signal()`s and must be called: `first`, `last`, `page`, `d_loading`, `d_numToleratedItems`, `numItemsInViewport`, `lastScrollPos`, `lazyLoadState`, `loaderArr`, `spacerStyle`, `contentStyle`, `contentEl`, `initialized`, `isRangeChanged`, the timer and listener handles, and the `default*` sizes. The `_contentTemplate`, `_itemTemplate`, `_loaderTemplate` and `_loaderIconTemplate` template fields are now `computed()`s. The getters (`vertical`, `horizontal`, `both`, `loadedItems`, `loadedRows`, `loadedColumns`), the public methods and the objects handed to the templates (`options` of the `content`, `item` and `loader` templates) are unchanged.

    **Before**

    ```ts
    const first = scroller.first;
    scroller.initialized = false;
    ```

    **After**

    ```ts
    const first = scroller.first();
    scroller.initialized.set(false);
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Removed**: the `contentStyleClass` accessor (read or write the `_contentStyleClass` signal; it is still filled from `options.contentStyleClass`), the `_options` property (the backing field of the `options` input; read `options()`), the `$pcScroller` property (dead — nothing in the library read it; the private `SCROLLER_INSTANCE` token was removed with it), and the `onChanges()`, `onAfterContentInit()` and `onAfterViewChecked()` hooks. The reactions of `onChanges()` now run in one `effect()` per change detection pass, the `pTemplate` templates are resolved by `computed()`s, and the host pass-through attributes and the deferred initialization run from `afterEveryRender()`.

    **Before**

    ```ts
    scroller.contentStyleClass = 'my-content';
    const options = scroller._options;
    ```

    **After**

    ```ts
    scroller._contentStyleClass.set('my-content');
    const options = scroller.options();
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `height`, the host's `style.height`, is now a signal bound through the host metadata. As before, it becomes `100%` once the scroll height is `100%` and stays that way.
