## Breaking change: `SplitButton`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes). `menuStyleClass` is unchanged.

    **Before**

    ```html
    <p-splitbutton label="Save" [model]="items" styleClass="w-full"></p-splitbutton> <p-splitbutton label="Save" [model]="items" [styleClass]="myClass"></p-splitbutton>
    ```

    **After**

    ```html
    <p-splitbutton label="Save" [model]="items" class="w-full"></p-splitbutton> <p-splitbutton label="Save" [model]="items" [class]="myClass"></p-splitbutton>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-splitbutton`, `p-splitButton` and `p-split-button`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Removed**: `showTransitionOptions` and `hideTransitionOptions` inputs (`@deprecated` since v21.0.0 and dead — nothing read them; the menu animation is driven by `motionOptions`).

    **Before**

    ```html
    <p-splitbutton label="Save" [model]="items" showTransitionOptions="150ms" [hideTransitionOptions]="hideOptions"></p-splitbutton>
    ```

    **After**

    ```html
    <p-splitbutton label="Save" [model]="items"></p-splitbutton>
    ```

    Removing the bindings is automated by the `remove-dead-inputs` migration (`ng update`), which now covers `p-splitbutton`, `p-splitButton` and `p-split-button`. Programmatic reads or writes of these properties are reported for manual review instead of being rewritten.

- **Removed**: `$pcSplitButton` property (dead — nothing in the library read it; it only exposed a parent `SplitButton` injected through the private `SPLITBUTTON_INSTANCE` token, which was removed with it).

    **Before**

    ```ts
    const parent = splitButton.$pcSplitButton;
    ```

    **After**

    ```ts
    // No replacement: delete the usage.
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `buttonDisabled` and `menuButtonDisabled` are now read-only signal inputs and no longer hold the effective disabled state. Setting `disabled` used to overwrite both properties; the effective state of each button now lives in `$buttonDisabled` and `$menuButtonDisabled`, which follow whichever of `disabled` and the button's own input changed last, as before.

    **Before**

    ```ts
    const isMainButtonDisabled = splitButton.buttonDisabled;
    const isMenuButtonDisabled = splitButton.menuButtonDisabled;
    ```

    **After**

    ```ts
    const isMainButtonDisabled = splitButton.$buttonDisabled();
    const isMenuButtonDisabled = splitButton.$menuButtonDisabled();
    ```

    Template bindings (`[disabled]="x"`, `[buttonDisabled]="y"`) are unchanged. Programmatic reads depend on which value is wanted, so this is not suited to an automated codemod.

- **Changed**: `model`, `severity`, `raised`, `rounded`, `text`, `outlined`, `size`, `plain`, `icon`, `iconPos`, `label`, `tooltip`, `tooltipOptions`, `menuStyle`, `menuStyleClass`, `dropdownIcon`, `dir`, `expandAriaLabel`, `buttonProps`, `menuButtonProps`, `autofocus`, `disabled` and `tabindex` are now signal inputs, and `_contentTemplate` and `_dropdownIconTemplate` are now `computed()`s. Template bindings are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

    **Before**

    ```ts
    const label = splitButton.label;
    splitButton.disabled = true;
    ```

    **After**

    ```ts
    const label = splitButton.label();
    // Bind the input in the template instead: <p-splitbutton [disabled]="true" />
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: `ariaId` is assigned when the component is created instead of in `onInit()`, the root pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, and the `pTemplate` templates are resolved by `computed()`s instead of `onAfterContentInit()`. The three hooks were removed from the class.
