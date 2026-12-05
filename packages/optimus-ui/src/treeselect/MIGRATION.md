## Breaking change: `TreeSelect`

- **Removed**: `$pcTreeSelect` property (dead — nothing in the library read it; it only exposed a parent `TreeSelect` injected through the private `TREESELECT_INSTANCE` token, which was removed with it).

    **Before**

    ```ts
    const parent = treeSelect.$pcTreeSelect;
    ```

    **After**

    Delete the usage; there is no direct replacement. The closest member is `$parentInstance`, inherited from `BaseComponent`, which is the nearest enclosing Optimus UI component of any kind. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `serializedValue` and `_closeIconTemplate` properties (dead — `serializedValue` was never assigned or read, and `_closeIconTemplate` was assigned from a `pTemplate="closeicon"` template but never rendered) and the `_options` backing field of the `options` input (superseded by the signal input itself).

    **Before**

    ```ts
    const nodes = treeSelect._options;
    ```

    **After**

    ```ts
    const nodes = treeSelect.options();
    ```

    Delete usages of `serializedValue` and `_closeIconTemplate`; there is nothing to replace them with. A `pTemplate="closeicon"` template inside `p-treeselect` is still accepted and still has no effect; use `pTemplate="clearicon"` for the clear icon.

- **Changed**: every input (`inputId`, `scrollHeight`, `metaKeySelection`, `display`, `selectionMode`, `tabindex`, `ariaLabel`, `ariaLabelledBy`, `placeholder`, `panelClass`, `panelStyle`, `panelStyleClass`, `containerStyle`, `containerStyleClass`, `labelStyle`, `labelStyleClass`, `overlayOptions`, `emptyMessage`, `filter`, `filterBy`, `filterMode`, `filterPlaceholder`, `filterLocale`, `filterInputAutoFocus`, `propagateSelectionDown`, `propagateSelectionUp`, `showClear`, `resetFilterOnHide`, `virtualScroll`, `virtualScrollItemSize`, `virtualScrollOptions`, `autofocus`, `options`, `loading`, `loadingMode`) is now a signal input. `value`, `overlayVisible`, `focused`, `filterValue`, `filteredNodes` and `expandedNodes` are now `signal()`s. `_valueTemplate`, `_headerTemplate`, `_emptyTemplate`, `_footerTemplate`, `_clearIconTemplate`, `_triggerIconTemplate`, `_dropdownIconTemplate`, `_filterIconTemplate`, `_itemTogglerIconTemplate`, `_itemCheckboxIconTemplate`, `_itemLoadingIconTemplate` and `templateMap` are now `computed()`s. Template bindings (`[filter]="true"`, `selectionMode="checkbox"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the signal inputs can no longer be assigned. The state signals are written with `.set()`; a plain assignment on an untyped receiver would silently replace the signal.

    **Before**

    ```ts
    pt = { root: ({ instance }) => ({ class: instance.overlayVisible ? 'is-open' : '' }) };
    const current = treeSelect.value;
    if (treeSelect.overlayVisible) {
        treeSelect.overlayVisible = false;
    }
    treeSelect.options = nodes;
    ```

    **After**

    ```ts
    pt = { root: ({ instance }) => ({ class: instance.overlayVisible() ? 'is-open' : '' }) };
    const current = treeSelect.value();
    if (treeSelect.overlayVisible()) {
        treeSelect.overlayVisible.set(false);
    }
    ```

    ```html
    <p-treeselect [(ngModel)]="value" [options]="nodes"></p-treeselect>
    ```

    Reads on a `TreeSelect` instance (`.overlayVisible` → `.overlayVisible()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: `expandedNodes` is replaced with a new array on every change instead of being mutated in place (`push` / `splice`). Hold on to the signal, not to the array it returned, and write it with `expandedNodes.set()` / `expandedNodes.update()`.

- **Changed**: replacing `options` no longer updates the tree state synchronously inside the input setter. The expanded path and partial selection for the current value are now recomputed in an `effect()`, so they are up to date after the change detection that follows the binding change. Code that set `options` and read `expandedNodes` (or a node's `expanded` / `partialSelected` flag) on the next line must wait for change detection, or call `updateTreeState()` itself.

    **Before**

    ```ts
    treeSelect.options = nodes;
    const expanded = treeSelect.expandedNodes;
    ```

    **After**

    ```ts
    this.nodes.set(nodes); // bound as [options]="nodes()"
    await this.appRef.whenStable();
    const expanded = treeSelect.expandedNodes();
    ```

- **Changed**: the filtered nodes of the inner tree are now read from `treeViewChild()._filteredNodes()` (see the `Tree` migration notes); `treeViewChild().filteredNodes()` only returns what `TreeSelect` bound.

- **Changed**: the `onAfterContentInit()` and `onAfterViewChecked()` hooks were removed from the class: the `pTemplate` templates and `templateMap` are resolved by `computed()`s, so they now follow templates added or removed after content init (`templateMap()` is `undefined` while there are no `pTemplate` templates), and the host and root pass-through attributes are refreshed from `afterEveryRender()`. That callback does not run during server-side rendering, so the `pt` host/root attributes are no longer part of the server-rendered HTML and are applied in the browser.

- **Changed**: `listId` is assigned when the instance is created instead of in `onInit()`, and the host `mousedown` handler moved from a `@HostListener` decorator to the component's `host` metadata. Neither changes behaviour for templates.
