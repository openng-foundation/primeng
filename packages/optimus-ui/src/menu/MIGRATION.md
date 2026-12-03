## Breaking change: `Menu`

- **Removed**: `showTransitionOptions` and `hideTransitionOptions` inputs (`@deprecated` since v21.0.0 and dead — nothing read them; the popup animation is driven by `motionOptions`).

    **Before**

    ```html
    <p-menu #menu [model]="items" [popup]="true" showTransitionOptions="150ms" [hideTransitionOptions]="hideOptions"></p-menu>
    ```

    **After**

    ```html
    <p-menu #menu [model]="items" [popup]="true"></p-menu>
    ```

    Removing the bindings is automated by the `remove-dead-inputs` migration (`ng update`), which now covers `p-menu`. Programmatic reads or writes of these properties are reported for manual review instead of being rewritten.

- **Removed**: `$pcMenu` property (dead — nothing in the library read it; it only exposed a parent `Menu` injected through the private `MENU_INSTANCE` token, which was removed with it).

    **Before**

    ```ts
    const parent = menu.$pcMenu;
    ```

    **After**

    ```ts
    // No replacement: delete the usage.
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `model`, `popup`, `style`, `styleClass`, `autoZIndex`, `baseZIndex`, `ariaLabel`, `ariaLabelledBy`, `id` and `tabindex` are now signal inputs; `dataP`, `_startTemplate`, `_endTemplate`, `_itemTemplate` and `_submenuHeaderTemplate` are now `computed()`s (`getTabIndexValue` and `activedescendant` are `computed()`s too, and are still read with a call); and `visible`, `overlayVisible`, `focused`, `container`, `target`, `preventDocumentDefault`, `scrollHandler`, `documentClickListener` and `documentResizeListener` are now `signal()`s. Template bindings are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned. `toggle()`, `show()` and `hide()` are unchanged.

    **Before**

    ```ts
    if (menu.visible) {
        menu.hide();
    }
    const items = menu.model;
    ```

    **After**

    ```ts
    if (menu.visible()) {
        menu.hide();
    }
    const items = menu.model();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: `item` (bound as `pMenuItemContent`) and `itemTemplate` on the `MenuItemContent` building block are now signal inputs.

- **Changed**: the host pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, and the `pTemplate` templates are resolved by `computed()`s instead of `onAfterContentInit()`. Both hooks were removed from the class.
