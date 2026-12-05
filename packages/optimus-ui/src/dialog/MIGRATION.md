## Breaking change: `Dialog`

- **Changed**: `visible` is now a `model()`. `[(visible)]`, `[visible]` and `(visibleChange)` work as before in templates. From code, read it with a call and write it with `set()`; the separate `visibleChange` property is gone, and a programmatic subscription moves to the model itself.

    **Before**

    ```ts
    dialog.visible = true;
    if (dialog.visible) {
        // ...
    }
    dialog.visibleChange.subscribe((visible) => log(visible));
    ```

    **After**

    ```ts
    dialog.visible.set(true);
    if (dialog.visible()) {
        // ...
    }
    dialog.visible.subscribe((visible) => log(visible));
    ```

    This depends on how the member is used, so it is not suited to an automated codemod.

- **Changed**: `style` is now a signal input that returns only what was bound. The style the dialog works with, a copy that dragging and resizing change, is the `_style` signal, and `originalStyle` is a signal holding the last object that was bound. Neither is mutated in place any more: each change replaces the object.

    **Before**

    ```ts
    const width = dialog.style?.width;
    dialog._style.width = '400px';
    ```

    **After**

    ```ts
    const width = dialog._style().width;
    dialog._style.update((style) => ({ ...style, width: '400px' }));
    ```

    This depends on how the member is used, so it is not suited to an automated codemod.

- **Changed**: every other input is now a signal input, including `hostName` and the template inputs (`headerTemplate`, bound as `content`, and `contentTemplate`, `footerTemplate`, `closeIconTemplate`, `maximizeIconTemplate`, `minimizeIconTemplate`, `headlessTemplate`). The `pTemplate` fields (`headerT`, `contentT`, `footerT`, `closeIconT`, `maximizeIconT`, `minimizeIconT`, `headlessT`) are now `computed()`s, and `maskVisible`, `maximized`, `dragging`, `resizing`, `wrapper`, `lastPageX`, `lastPageY`, `styleElement` and the listener handles are now `signal()`s. Input bindings in templates are unchanged, but reading these members now requires a call, both from code and from a template that reads them through a reference to the component (`dialog.maximized()` instead of `dialog.maximized`), including inside `pt` callbacks that receive `instance`; the inputs can no longer be assigned. `close()`, `maximize()`, `focus()` and the other methods are unchanged.

    **Before**

    ```ts
    if (dialog.maximized) {
        dialog.maximize();
    }
    const modal = dialog.modal;
    ```

    **After**

    ```ts
    if (dialog.maximized()) {
        dialog.maximize();
    }
    const modal = dialog.modal();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Removed**: the `_visible` backing field (read `visible()`), the `$showHeader` signal (read `showHeader()`), the `$pcDialog` property (dead — nothing in the library read it; the private `DIALOG_INSTANCE` token was removed with it), and the `onAfterContentInit()`, `onAfterContentChecked()` and `onAfterViewChecked()` hooks. `$headlessTemplate` is now a `computed()` over the three headless template sources, the `pTemplate` templates are resolved by `computed()`s, and the host pass-through attributes are refreshed from `afterEveryRender()`.
