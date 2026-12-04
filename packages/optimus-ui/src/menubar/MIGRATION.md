## Breaking change: `Menubar`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes). The `styleClass` property of a menu item is unaffected.

    **Before**

    ```html
    <p-menubar [model]="items" styleClass="w-full"></p-menubar> <p-menubar [model]="items" [styleClass]="myClass"></p-menubar>
    ```

    **After**

    ```html
    <p-menubar [model]="items" class="w-full"></p-menubar> <p-menubar [model]="items" [class]="myClass"></p-menubar>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-menubar`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Changed**: `id` is now a signal input and no longer holds the generated id. When no `id` is bound, the id used for the root list and the menu items is generated as before; read the effective value from `$id()`.

    **Before**

    ```ts
    const menuId = menubar.id;
    ```

    **After**

    ```ts
    const menuId = menubar.$id();
    ```

    This depends on how the member is used, so it is not suited to an automated codemod.

- **Removed**: `_model` property (the backing field of the `model` input; read `model()`), the `mouseLeaveSubscriber` property of `Menubar` and `MenubarSub` (the subscriptions now end with the component through `takeUntilDestroyed()`), the `$pcMenubar` property (dead — nothing in the library read it; it only exposed a parent `Menubar` injected through the private `MENUBAR_INSTANCE` token, which was removed with it), and `onAfterContentInit()` (the `pTemplate` templates are now resolved by `computed()`s).

    **Before**

    ```ts
    const items = menubar._model;
    ```

    **After**

    ```ts
    const items = menubar.model();
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `model`, `autoZIndex`, `baseZIndex`, `autoDisplay`, `autoHide`, `breakpoint`, `autoHideDelay`, `ariaLabel` and `ariaLabelledBy` are now signal inputs; `focusedItemId` is now a method, read with a call (`focusedItemId()`); the `_startTemplate`, `_endTemplate`, `_itemTemplate`, `_menuIconTemplate` and `_submenuIconTemplate` template fields are now `computed()`s; and `mobileActive`, `focused`, `dirty`, `searchValue`, `searchTimeout`, `outsideClickListener` and `resizeListener` are now `signal()`s. Input bindings in templates are unchanged, but reading these members now requires a call, both from code and from a template that reads them through a reference to the component (`ref.member()` instead of `ref.member`), including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned. `toggle()`, `show()`, `hide()` and the `processedItems` and `visibleItems` getters are unchanged. `MenubarService` is unchanged and still built on RxJS; as before, it takes `autoHide` and `autoHideDelay` once, when the menubar is initialized.

    **Before**

    ```ts
    if (menubar.mobileActive) {
        menubar.hide();
    }
    pt = { button: ({ instance }) => ({ class: { active: instance.mobileActive } }) };
    ```

    **After**

    ```ts
    if (menubar.mobileActive()) {
        menubar.hide();
    }
    pt = { button: ({ instance }) => ({ class: { active: instance.mobileActive() } }) };
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the host pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`. The hook was removed from the class.

## Breaking change: `MenubarSub`

- **Changed**: every input (`items`, `itemTemplate`, `root`, `autoZIndex`, `baseZIndex`, `mobileActive`, `autoDisplay`, `menuId`, `ariaLabel`, `ariaLabelledBy`, `level`, `focusedItemId`, `activeItemPath`, `inlineStyles` and `submenuiconTemplate`) is now a signal input. Custom `pt` callbacks and code holding a `MenubarSub` reference must call them (`instance.level()`).
