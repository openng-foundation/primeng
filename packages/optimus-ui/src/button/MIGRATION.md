## Breaking change: `Button`

- **Changed**: every input of the `p-button` component (`hostName`, `type`, `badge`, `disabled`, `raised`, `rounded`, `text`, `plain`, `outlined`, `link`, `tabindex`, `size`, `variant`, `style`, `styleClass`, `badgeClass`, `badgeSeverity`, `ariaLabel`, `autofocus`, `iconPos`, `icon`, `label`, `loading`, `loadingIcon`, `severity` and `buttonProps`) is now a signal input, and `hasFluid`, `hasIcon`, `dataP`, `dataIconP`, `dataLabelP`, `_contentTemplate`, `_iconTemplate` and `_loadingIconTemplate` are now `computed()`s. Template bindings are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

    **Before**

    ```ts
    const isLoading = button.loading;
    button.label = 'Save';
    ```

    **After**

    ```ts
    const isLoading = button.loading();
    // Bind the input in the template instead: <p-button [label]="label" />
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Removed**: `$pcButton` property (dead — nothing in the library read it; it only exposed a parent `Button` injected through the private `BUTTON_INSTANCE` token, which was removed with it).

    **Before**

    ```ts
    const parent = button.$pcButton;
    ```

    **After**

    ```ts
    // No replacement: delete the usage.
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: the host pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, and the `pTemplate` templates are resolved by `computed()`s instead of `onAfterContentInit()`. Both hooks were removed from the class.

## Breaking change: `ButtonDirective`

- **Changed**: `label`, `icon`, `loading`, `severity` and `buttonProps` are now read-only signal inputs and no longer hold the effective value. Their getters used to return the backing fields, which `buttonProps` could overwrite; the effective values now live in `_label`, `_icon` and `_loading` (signals), which follow whichever of the input and `buttonProps` changed last. The DOM is still updated when `label`, `icon`, `loading` or `severity` changes after the first render, and still not when only `buttonProps` changes, as before.

    **Before**

    ```ts
    const label = buttonDirective.label;
    buttonDirective.loading = true;
    ```

    **After**

    ```ts
    const label = buttonDirective._label();
    // Bind the input in the template instead: <button pButton [loading]="loading"></button>
    ```

    When `label` (or `icon`, `loading`, `severity`) and a `buttonProps` object containing the same key are both bound from the start, the value from `buttonProps` is used; the result used to depend on the order of the two bindings in the template.

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: `hostName`, `text`, `plain`, `raised`, `size`, `outlined`, `rounded`, `iconPos` and `loadingIcon` are now signal inputs, `hasFluid` is now a `computed()`, and `initialized` is now a `signal()`. Template bindings are unchanged, but reading these members from code now requires a call. Because `text` is now reactive, the `p-button-text` host class of a button that uses `pButtonLabel` follows a later change of `text`.

- **Removed**: `_buttonProps` property (the backing field of the `buttonProps` input; read `buttonProps()`), and the `$pcButtonDirective` property (dead — nothing in the library read it; it only exposed a parent `ButtonDirective` injected through the private `BUTTON_DIRECTIVE_INSTANCE` token, which was removed with it).

    **Before**

    ```ts
    const props = buttonDirective._buttonProps;
    ```

    **After**

    ```ts
    const props = buttonDirective.buttonProps();
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: the root pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`. `onAfterViewInit()` is kept, because it also applies the button classes during server rendering.

## Breaking change: `ButtonLabel` and `ButtonIcon`

- **Removed**: `$pcButtonLabel` and `$pcButtonIcon` properties (dead — nothing in the library read them; they only exposed a parent directive injected through the private `BUTTON_LABEL_INSTANCE` and `BUTTON_ICON_INSTANCE` tokens, which were removed with them). There is no replacement: delete the usage.

- **Changed**: the pass-through attributes of both directives are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, which was removed from both classes.
