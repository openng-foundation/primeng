## Breaking change: `MegaMenu`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes). The `styleClass` property of a menu item is unaffected.

    **Before**

    ```html
    <p-megamenu [model]="items" styleClass="w-full"></p-megamenu> <p-megamenu [model]="items" [styleClass]="myClass"></p-megamenu>
    ```

    **After**

    ```html
    <p-megamenu [model]="items" class="w-full"></p-megamenu> <p-megamenu [model]="items" [class]="myClass"></p-megamenu>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-megamenu`, `p-megaMenu` and `p-mega-menu`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Changed**: `id` is now a signal input and no longer holds the generated id. When no `id` is bound, the id used for the host and the menu items is generated as before; read the effective value from `$id()`.

    **Before**

    ```ts
    const menuId = megaMenu.id;
    ```

    **After**

    ```ts
    const menuId = megaMenu.$id();
    ```

    This depends on how the member is used, so it is not suited to an automated codemod.

- **Removed**: `_model` property (the backing field of the `model` input; read `model()`), the `_menuIconTemplate` property (dead — assigned from a `pTemplate="menuicon"` but never rendered), and the `$pcMegaMenu` and `$pcMegaMenuSub` properties of `MegaMenuSub` (dead — nothing in the library read them; `MegaMenuSub` reaches its menu through `megaMenu`). The private `MEGAMENU_INSTANCE` and `MEGAMENU_SUB_INSTANCE` tokens were removed with them.

    **Before**

    ```ts
    const items = megaMenu._model;
    const menu = megaMenuSub.$pcMegaMenu;
    ```

    **After**

    ```ts
    const items = megaMenu.model();
    const menu = megaMenuSub.megaMenu;
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `model`, `orientation`, `ariaLabel`, `ariaLabelledBy`, `breakpoint`, `scrollHeight`, `disabled` and `tabindex` are now signal inputs; `focusedItemId` is now a method, read with a call (`focusedItemId()`); the `_startTemplate`, `_endTemplate`, `_submenuIconTemplate`, `_itemTemplate`, `_buttonTemplate` and `_buttonIconTemplate` template fields are now `computed()`s; and `mobileActive`, `focused`, `dirty`, `searchValue`, `searchTimeout`, `outsideClickListener` and `resizeListener` are now `signal()`s. Input bindings in templates are unchanged, but reading these members now requires a call, both from code and from a template that reads them through a reference to the component (`ref.member()` instead of `ref.member`), including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned. The `processedItems` and `visibleItems` getters and the public methods are unchanged.

    **Before**

    ```ts
    const isOpen = megaMenu.mobileActive;
    megaMenu.mobileActive = false;
    ```

    **After**

    ```ts
    const isOpen = megaMenu.mobileActive();
    megaMenu.mobileActive.set(false);
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the root pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, and the `pTemplate` templates are resolved by `computed()`s instead of `onAfterContentInit()`. Both hooks were removed from `MegaMenu`, and `onAfterViewChecked()` from `MegaMenuSub`.

## Breaking change: `MegaMenuSub`

- **Changed**: every input (`id`, `items`, `itemTemplate`, `menuId`, `ariaLabel`, `ariaLabelledBy`, `level`, `focusedItemId`, `disabled`, `orientation`, `activeItem`, `submenu`, `queryMatches`, `mobileActive`, `scrollHeight`, `tabindex` and `root`) is now a signal input. Reading them from code requires a call.
