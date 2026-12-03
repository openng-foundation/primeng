## Breaking change: `Drawer`

- **Removed**: `transitionOptions` input (`@deprecated` since v21.0.0 and dead — nothing read it; the open/close animation is driven by `motionOptions`).

    **Before**

    ```html
    <p-drawer [(visible)]="visible" transitionOptions="300ms"></p-drawer>
    ```

    **After**

    ```html
    <p-drawer [(visible)]="visible"></p-drawer>
    ```

    Removing the binding is automated by the `remove-dead-inputs` migration (`ng update`), which now covers `p-drawer`. `transitionOptions` is still a live input on other components (e.g. Dialog), so programmatic usages are not reported.

- **Removed**: `_visible` property (the backing field of the `visible` input, which is now a signal input), the `initialized`, `_position` and `_fullScreen` properties (dead — `initialized` was written but never read, the other two were never used), the `onAfterViewInit()` hook, which only set `initialized`, and the `$pcDrawer` property (dead — nothing in the library read it; it only exposed a parent `Drawer` injected through the private `DRAWER_INSTANCE` token, which was removed with it).

    **Before**

    ```ts
    const isOpen = drawer._visible;
    ```

    **After**

    ```ts
    const isOpen = drawer.visible();
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `visible` is now a signal input and can no longer be assigned from code. `[(visible)]`, `[visible]` and `(visibleChange)` are unchanged, and an `undefined` or `null` binding is still treated as `false`. `modalVisible` (whether the drawer is rendered) is now a `linkedSignal()` that turns `true` when `visible` does and stays `true` until the leave animation ends.

    **Before**

    ```ts
    drawer.visible = true;
    if (drawer.modalVisible) {
        // ...
    }
    ```

    **After**

    ```html
    <p-drawer [(visible)]="visible"></p-drawer>
    ```

    ```ts
    this.visible = true;
    if (drawer.modalVisible()) {
        // ...
    }
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: `blockScroll`, `style`, `styleClass`, `ariaCloseLabel`, `autoZIndex`, `baseZIndex`, `modal`, `closeButtonProps`, `dismissible`, `showCloseIcon`, `closeOnEscape`, `header`, `maskStyle` and `closable` are now signal inputs; `dataP`, `_headerTemplate`, `_footerTemplate`, `_contentTemplate`, `_closeIconTemplate` and `_headlessTemplate` are now `computed()`s; and `container`, `mask`, `maskClickListener`, `documentEscapeListener` and `animationEndListener` are now `signal()`s. Template bindings are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned. `show()`, `hide()` and `close()` are unchanged.

    **Before**

    ```ts
    const isModal = drawer.modal;
    const panel = drawer.container;
    ```

    **After**

    ```ts
    const isModal = drawer.modal();
    const panel = drawer.container();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the host pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, and the `pTemplate` templates are resolved by `computed()`s instead of `onAfterContentInit()`. Both hooks were removed from the class.
