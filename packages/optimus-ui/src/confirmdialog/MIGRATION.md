## Breaking change: `ConfirmDialog`

- **Changed**: `visible` is now a signal input and can no longer be assigned from code. It returns only what was bound; the state the dialog follows, which the confirmation service and the buttons also write, is the `_visible` signal.

    **Before**

    ```ts
    confirmDialog.visible = true;
    if (confirmDialog.visible) {
        // ...
    }
    ```

    **After**

    ```ts
    confirmDialog._visible.set(true);
    if (confirmDialog._visible()) {
        // ...
    }
    ```

    This depends on how the member is used, so it is not suited to an automated codemod.

- **Changed**: every other input is now a signal input; the `_headerTemplate`, `_footerTemplate`, `_messageTemplate`, `_iconTemplate`, `_rejectIconTemplate`, `_acceptIconTemplate` and `_headlessTemplate` template fields are now `computed()`s; and `confirmation`, `maskVisible` and `styleElement` are now `signal()`s. Input bindings in templates are unchanged, but reading these members now requires a call, both from code and from a template that reads them through a reference to the component, including inside `pt` callbacks that receive `instance`; the inputs can no longer be assigned. `option()` still resolves a name from the current confirmation first and from the inputs second, and `accept`/`reject` handling is unchanged.

    **Before**

    ```ts
    const message = confirmDialog.confirmation?.message ?? confirmDialog.message;
    ```

    **After**

    ```ts
    const message = confirmDialog.confirmation()?.message ?? confirmDialog.message();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Removed**: the `_visible` and `_style` backing fields as plain properties (`_visible` is now the signal described above; read `style()`), the `subscription` and `translationSubscription` properties (the subscriptions now end with the component through `takeUntilDestroyed()`), the `$pcConfirmDialog` property (dead — nothing in the library read it; the private `CONFIRMDIALOG_INSTANCE` token was removed with it), and the `onAfterContentInit()` and `onAfterViewChecked()` hooks. The `pTemplate` templates are resolved by `computed()`s and the host pass-through attributes are refreshed from `afterEveryRender()`.
