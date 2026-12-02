## Breaking change: `ConfirmPopup`

- **Removed**: `showTransitionOptions` and `hideTransitionOptions` inputs (`@deprecated` since v21.0.0 and dead — nothing read them; the show/hide animation is driven by `motionOptions`).

    **Before**

    ```html
    <p-confirmpopup key="delete" showTransitionOptions="150ms" [hideTransitionOptions]="hideOptions"></p-confirmpopup>
    ```

    **After**

    ```html
    <p-confirmpopup key="delete"></p-confirmpopup>
    ```

    Removing the bindings is automated by the `remove-dead-inputs` migration (`ng update`), which now covers `p-confirmpopup`. Programmatic reads or writes of these properties are reported for manual review instead of being rewritten.

- **Removed**: `$pcConfirmPopup` property (dead — nothing in the library read it; it only exposed a parent `ConfirmPopup` injected through the private `CONFIRMPOPUP_INSTANCE` token, which was removed with it).

    **Before**

    ```ts
    const parent = confirmPopup.$pcConfirmPopup;
    ```

    **After**

    ```ts
    // No replacement: delete the usage.
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `key`, `defaultFocus`, `autoZIndex`, `baseZIndex`, `style` and `styleClass` are now signal inputs, `_contentTemplate`, `_acceptIconTemplate`, `_rejectIconTemplate` and `_headlessTemplate` are now `computed()`s, and `confirmation`, `container`, `autoFocusAccept`, `autoFocusReject`, `documentClickListener`, `documentResizeListener` and `scrollHandler` are now `signal()`s. Template bindings (`key="delete"`, `[autoZIndex]="false"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

    **Before**

    ```ts
    const message = confirmPopup.confirmation?.message;
    confirmPopup.defaultFocus = 'reject';
    ```

    **After**

    ```ts
    const message = confirmPopup.confirmation()?.message;
    // Bind the input in the template instead: <p-confirmpopup defaultFocus="reject" />
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the host pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, and the `pTemplate` templates are resolved by `computed()`s instead of `onAfterContentInit()`. Both hooks were removed from the class.
