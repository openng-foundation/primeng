## Breaking change: `PanelMenu`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes). The `styleClass` property of a menu item is unaffected.

    **Before**

    ```html
    <p-panelmenu [model]="items" styleClass="w-full md:w-80"></p-panelmenu> <p-panelmenu [model]="items" [styleClass]="myClass"></p-panelmenu>
    ```

    **After**

    ```html
    <p-panelmenu [model]="items" class="w-full md:w-80"></p-panelmenu> <p-panelmenu [model]="items" [class]="myClass"></p-panelmenu>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-panelmenu`, `p-panelMenu` and `p-panel-menu`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Removed**: `transitionOptions` input (`@deprecated` since v21.0.0 and dead — it was only handed down to the internal lists, which never read it; the animation is driven by `motionOptions`). The matching inputs of `PanelMenuList` and `PanelMenuSub` were removed with it.

    **Before**

    ```html
    <p-panelmenu [model]="items" transitionOptions="300ms ease-in"></p-panelmenu>
    ```

    **After**

    ```html
    <p-panelmenu [model]="items"></p-panelmenu>
    ```

    Removing the binding is automated by the `remove-dead-inputs` migration (`ng update`), which now covers `p-panelmenu`, `p-panelMenu` and `p-panel-menu`. `transitionOptions` is a live input on other components, so programmatic reads or writes are not reported; search for them by hand.

- **Changed**: `id` is now a signal input and no longer holds the generated id. When no `id` is bound, the id used for the panels, headers and items is generated as before; read the effective value from `$id()`.

    **Before**

    ```ts
    const menuId = panelMenu.id;
    ```

    **After**

    ```ts
    const menuId = panelMenu.$id();
    ```

    This depends on how the member is used, so it is not suited to an automated codemod.

- **Changed**: `model`, `multiple` and `tabindex` are now signal inputs, and the `_submenuIconTemplate`, `_headerIconTemplate` and `_itemTemplate` template fields are now `computed()`s. Input bindings in templates are unchanged, but reading these members now requires a call, both from code and from a template that reads them through a reference to the component (`ref.member()` instead of `ref.member`), including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned. `collapseAll()` and the item helpers (`isItemActive()`, `getPanelId()`, …) are unchanged; panels are still expanded and collapsed by writing `expanded` on the model items.

    **Before**

    ```ts
    const first = panelMenu.model[0];
    pt = { root: ({ instance }) => ({ 'data-multiple': instance.multiple }) };
    ```

    **After**

    ```ts
    const first = panelMenu.model()[0];
    pt = { root: ({ instance }) => ({ 'data-multiple': instance.multiple() }) };
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Removed**: the `$pcPanelMenu` property of `PanelMenu` and `PanelMenuSub` (dead — nothing in the library read it; `PanelMenuSub` reaches its menu through `panelMenu`), and `onAfterContentInit()` (the `pTemplate` templates are now resolved by `computed()`s). The private `PANELMENU_INSTANCE` and `PANELMENUSUB_INSTANCE` tokens were removed with them.

- **Changed**: the host pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`. The hook was removed from `PanelMenu` and `PanelMenuSub`.

## Breaking change: `PanelMenuList`

- **Changed**: `panelId`, `items`, `itemTemplate`, `parentExpanded`, `root`, `tabindex` and `activeItem` are now signal inputs; `focusedItemId` is a method (`focusedItemId()`); `focused`, `searchValue` and `searchTimeout` are `signal()`s; and `processedItems` is a `linkedSignal()` that is rebuilt from `items` whenever an input of the list changes, as `onChanges()` did. `onChanges()` was removed.

- **Removed**: the `id` and `expanded` inputs (dead — `PanelMenu` never bound them and nothing read them).

## Breaking change: `PanelMenuSub`

- **Changed**: every input (`panelId`, `focusedItemId`, `items`, `itemTemplate`, `level`, `activeItemPath`, `root`, `tabindex` and `parentExpanded`) is now a signal input.
