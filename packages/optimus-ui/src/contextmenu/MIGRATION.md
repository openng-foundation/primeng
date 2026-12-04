## Breaking change: `ContextMenu`

- **Changed**: `target` is now a signal input and can no longer be assigned from code. Assigning it before calling `show()` never had an effect: the trigger listener is bound to the target once, when the component is initialized, and `show(event)` positions the menu from the event.

    **Before**

    ```ts
    onContextMenu(event) {
        this.cm.target = event.currentTarget;
        this.cm.show(event);
    }
    ```

    **After**

    ```ts
    onContextMenu(event) {
        this.cm.show(event);
    }
    ```

    Delete the assignment. To bind a trigger element, use the template binding (`[target]="element"`). If an `onShow` handler or other application code read `contextMenu.target` to learn which element was clicked, keep that element in your own state instead (`this.activeTarget = event.currentTarget`): `target()` now holds only the bound input, and is `undefined` when nothing is bound. This depends on the call site, so it is not suited to an automated codemod.

- **Changed**: `id` is now a signal input and no longer holds the generated id. When no `id` is bound, the id used for the menu and its items is generated as before; read the effective value from `$id()`.

    **Before**

    ```ts
    const menuId = contextMenu.id;
    ```

    **After**

    ```ts
    const menuId = contextMenu.$id();
    ```

    This depends on how the member is used, so it is not suited to an automated codemod.

- **Removed**: `_model` property (the backing field of the `model` input; read `model()`), the `outsideClickListener` property (dead — never assigned nor read), and `onAfterContentInit()` (the `pTemplate` templates are now resolved by `computed()`s).

    **Before**

    ```ts
    const items = contextMenu._model;
    ```

    **After**

    ```ts
    const items = contextMenu.model();
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `model`, `triggerEvent`, `global`, `style`, `styleClass`, `autoZIndex`, `baseZIndex`, `breakpoint`, `ariaLabel`, `ariaLabelledBy` and `pressDelay` are now signal inputs; `focusedItemId` is now a method, read with a call (`focusedItemId()`); `_itemTemplate` and `_submenuIconTemplate` are now `computed()`s; and `focused`, `container`, `pageX`, `pageY`, `searchValue`, `searchTimeout`, `pressTimer`, `handleSubmenuAfterLeave` and the listener handles (`resizeListener`, `triggerEventListener`, `documentClickListener`, `documentTriggerListener`, `touchEndListener`) are now `signal()`s. Input bindings in templates are unchanged, but reading these members now requires a call, both from code and from a template that reads them through a reference to the component (`ref.member()` instead of `ref.member`), including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned. `show()`, `hide()`, `toggle()` and the `processedItems` and `visibleItems` getters are unchanged, and `hideCallback` is still a plain property that can be assigned.

    **Before**

    ```ts
    const isFocused = contextMenu.focused;
    const activeId = contextMenu.focusedItemId;
    ```

    **After**

    ```ts
    const isFocused = contextMenu.focused();
    const activeId = contextMenu.focusedItemId();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

## Breaking change: `ContextMenuSub`

- **Changed**: every input (`visible`, `items`, `itemTemplate`, `root`, `autoZIndex`, `baseZIndex`, `popup`, `menuId`, `ariaLabel`, `ariaLabelledBy`, `level`, `focusedItemId`, `activeItemPath`, `motionOptions` and `tabindex`) is now a signal input. `render` is now a `linkedSignal()` that turns `true` when `visible` does (always for a root list) and stays `true` until the leave animation ends.

- **Removed**: `_visible` property (the backing field of the `visible` input; read `visible()`), and the `$pcContextMenuSub` property (dead — nothing in the library read it; it only exposed a parent `ContextMenuSub` injected through the private `CONTEXTMENUSUB_INSTANCE` token, which was removed with it). `$pcContextMenu` is kept, since the sub-list uses it to resolve pass-through options.
