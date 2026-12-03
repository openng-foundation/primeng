## Breaking change: `InputMask`

- **Changed**: `mask` is now a signal input and can no longer be assigned from code. Changing the bound mask still rebuilds the buffer, clears the value and notifies the form model, but this now happens during the component's change detection instead of synchronously inside the setter.

    **Before**

    ```ts
    inputMask.mask = '999-999';
    const mask = inputMask.mask;
    ```

    **After**

    ```html
    <p-inputmask [mask]="mask" [(ngModel)]="value" />
    ```

    ```ts
    this.mask = '999-999';
    const mask = inputMask.mask();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Removed**: `_mask` property (the backing field of the `mask` input; read `mask()`), the `input` property (dead — never assigned nor read; the element is available through `inputViewChild()`), and the `$pcInputMask` property (dead — nothing in the library read it; it only exposed a parent `InputMask` injected through the private `INPUTMASK_INSTANCE` token, which was removed with it).

    **Before**

    ```ts
    const mask = inputMask._mask;
    ```

    **After**

    ```ts
    const mask = inputMask.mask();
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `type`, `slotChar`, `autoClear`, `showClear`, `style`, `inputId`, `styleClass`, `placeholder`, `tabindex`, `title`, `ariaLabel`, `ariaLabelledBy`, `ariaRequired`, `readonly`, `unmask`, `characterPattern`, `autofocus`, `autocomplete` and `keepBuffer` are now signal inputs, `_clearIconTemplate` is now a `computed()`, and `value`, `defs`, `tests`, `partialPosition`, `firstNonMaskPos`, `lastRequiredNonMaskPos`, `len`, `oldVal`, `buffer`, `defaultBuffer`, `focusText`, `caretTimeoutId`, `androidChrome` and `focused` are now `signal()`s. Template bindings are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

    **Before**

    ```ts
    const value = inputMask.value;
    const isFocused = inputMask.focused;
    ```

    **After**

    ```ts
    const value = inputMask.value();
    const isFocused = inputMask.focused();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the root pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, and the `pTemplate="clearicon"` template is resolved by a `computed()` instead of `onAfterContentInit()`. Both hooks were removed from the class.

## Breaking change: `InputMaskDirective`

- **Changed**: `defs`, `tests`, `partialPosition`, `firstNonMaskPos`, `lastRequiredNonMaskPos`, `len`, `oldVal`, `buffer`, `defaultBuffer`, `focusText`, `caretTimeoutId`, `androidChrome` and `focused` are now `signal()`s; reading them from code requires a call. The directive's inputs were already signal inputs and are unchanged.

- **Removed**: `$pcInputMaskDirective` property (dead — nothing in the library read it; it only exposed a parent `InputMaskDirective` injected through the private `INPUTMASK_DIRECTIVE_INSTANCE` token, which was removed with it). There is no replacement: delete the usage.
