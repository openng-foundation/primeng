## Breaking change: `TieredMenu`

- **Removed**: `showTransitionOptions` and `hideTransitionOptions` inputs (`@deprecated` since v21.0.0 and dead — nothing read them; the popup animation is driven by `motionOptions`).

    **Before**

    ```html
    <p-tieredmenu #menu [model]="items" [popup]="true" showTransitionOptions="150ms" [hideTransitionOptions]="hideOptions"></p-tieredmenu>
    ```

    **After**

    ```html
    <p-tieredmenu #menu [model]="items" [popup]="true"></p-tieredmenu>
    ```

    Removing the bindings is automated by the `remove-dead-inputs` migration (`ng update`), which now covers `p-tieredmenu`, `p-tieredMenu` and `p-tiered-menu`. Programmatic reads or writes of these properties are reported for manual review instead of being rewritten.

- **Changed**: `id` is now a signal input and no longer holds the generated id. When no `id` is bound, the id used for the menu and its items is generated as before; read the effective value from `$id()`.

    **Before**

    ```ts
    const menuId = tieredMenu.id;
    ```

    **After**

    ```ts
    const menuId = tieredMenu.$id();
    ```

    This depends on how the member is used, so it is not suited to an automated codemod.

- **Removed**: `_model` property (the backing field of the `model` input; read `model()`), and `onAfterContentInit()` (the `pTemplate` templates are now resolved by `computed()`s, so a template added after the first render is picked up too).

    **Before**

    ```ts
    const items = tieredMenu._model;
    ```

    **After**

    ```ts
    const items = tieredMenu.model();
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `model`, `popup`, `style`, `styleClass`, `breakpoint`, `autoZIndex`, `baseZIndex`, `autoDisplay`, `ariaLabel`, `ariaLabelledBy`, `disabled` and `tabindex` are now signal inputs; `focusedItemId` is now a method, read with a call (`focusedItemId()`); `_itemTemplate` and `_submenuIconTemplate` are now `computed()`s; and `visible`, `focused`, `dirty`, `container`, `target`, `relatedTarget`, `relativeAlign`, `searchValue`, `searchTimeout`, `scrollHandler`, `outsideClickListener` and `resizeListener` are now `signal()`s. Input bindings in templates are unchanged, but reading these members now requires a call, both from code and from a template that reads them through a reference to the component (`ref.member()` instead of `ref.member`), and the inputs can no longer be assigned. `show()`, `hide()`, `toggle()` and the `processedItems` and `visibleItems` getters are unchanged.

    **Before**

    ```ts
    if (tieredMenu.visible) {
        tieredMenu.hide();
    }
    tieredMenu.target = anchor;
    ```

    **After**

    ```ts
    if (tieredMenu.visible()) {
        tieredMenu.hide();
    }
    tieredMenu.target.set(anchor);
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: `pt` callbacks that receive `instance` must call the members listed above. The `root` section is also resolved for every sub-list, where `instance` is a `TieredMenuSub` that has no `disabled`, `visible` or `focused`; reading them there used to give `undefined` and a call now throws, so guard the call.

    **Before**

    ```ts
    pt = { root: ({ instance }) => ({ class: { 'is-disabled': instance?.disabled } }) };
    ```

    **After**

    ```ts
    pt = { root: ({ instance }) => ({ class: { 'is-disabled': instance?.disabled?.() } }) };
    ```

    This depends on the callback, so it is not suited to an automated codemod.

- **Changed**: the host pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`. The hook was removed from `TieredMenu` and `TieredMenuSub`.

## Breaking change: `TieredMenuSub`

- **Changed**: every input (`visible`, `items`, `itemTemplate`, `root`, `autoDisplay`, `autoZIndex`, `baseZIndex`, `popup`, `menuId`, `ariaLabel`, `ariaLabelledBy`, `level`, `focusedItemId`, `motionOptions`, `tabindex` and `inlineStyles`) is now a signal input. `render` is now a `linkedSignal()` that turns `true` when `visible` does (always for a root list) and stays `true` until the leave animation ends.

- **Removed**: `_visible` property (the backing field of the `visible` input; read `visible()`), and the `$pcTieredMenuSub` property (dead — nothing in the library read it; it only exposed a parent `TieredMenuSub` injected through the private `TIEREDMENUSUB_INSTANCE` token, which was removed with it). `$pcTieredMenu` is kept, since the sub-list uses it to resolve pass-through options.
