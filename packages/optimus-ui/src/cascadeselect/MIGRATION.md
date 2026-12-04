## Breaking change: `CascadeSelect`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes). `panelStyleClass` is unaffected.

    **Before**

    ```html
    <p-cascadeselect [(ngModel)]="value" [options]="countries" styleClass="w-56"></p-cascadeselect> <p-cascadeselect [(ngModel)]="value" [options]="countries" [styleClass]="myClass"></p-cascadeselect>
    ```

    **After**

    ```html
    <p-cascadeselect [(ngModel)]="value" [options]="countries" class="w-56"></p-cascadeselect> <p-cascadeselect [(ngModel)]="value" [options]="countries" [class]="myClass"></p-cascadeselect>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-cascadeselect`, `p-cascadeSelect` and `p-cascade-select`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Changed**: `id` is now a signal input and no longer holds the generated id. When no `id` is bound, the id used for the list and its options is generated as before; read the effective value from `$id()`.

    **Before**

    ```ts
    const selectId = cascadeSelect.id;
    ```

    **After**

    ```ts
    const selectId = cascadeSelect.$id();
    ```

    This depends on how the member is used, so it is not suited to an automated codemod.

- **Changed**: `value` is now a signal input and is no longer overwritten by the component. The value that follows every model update, and that the `value` template receives, is the `_value` signal.

    **Before**

    ```ts
    const current = cascadeSelect.value;
    ```

    **After**

    ```ts
    const current = cascadeSelect._value(); // or cascadeSelect.modelValue()
    ```

    This depends on how the member is used, so it is not suited to an automated codemod.

- **Changed**: every other input (`options`, `optionLabel`, `optionValue`, `optionGroupLabel`, `optionGroupChildren`, `optionDisabled`, `placeholder`, `dataKey`, `inputId`, `tabindex`, `ariaLabel`, `ariaLabelledBy`, `inputLabel`, `showClear`, `panelStyle`, `panelStyleClass`, `overlayOptions`, `autofocus`, `loading`, `loadingIcon`, `breakpoint`, `focusOnHover`, `selectOnFocus`, `autoOptionFocus`, `searchLocale` and the message inputs) is now a signal input; the `_valueTemplate`, `_optionTemplate`, `_headerTemplate`, `_footerTemplate`, `_triggerIconTemplate`, `_loadingIconTemplate`, `_groupIconTemplate` and `_clearIconTemplate` template fields are now `computed()`s; and `focused`, `overlayVisible`, `clicked`, `dirty`, `searchValue`, `searchTimeout`, `initialized`, `processedOptions`, `query` and `matchMediaListener` are now signals. Input bindings in templates are unchanged, but reading these members now requires a call, both from code and from a template that reads them through a reference to the component (`ref.member()` instead of `ref.member`), including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned. `show()`, `hide()`, `clear()`, the message getters, `focusedOptionId` and `label()` are unchanged.

    **Before**

    ```ts
    if (cascadeSelect.overlayVisible) {
        cascadeSelect.hide();
    }
    pt = { root: ({ instance }) => ({ class: { clearable: instance.showClear } }) };
    ```

    **After**

    ```ts
    if (cascadeSelect.overlayVisible()) {
        cascadeSelect.hide();
    }
    pt = { root: ({ instance }) => ({ class: { clearable: instance.showClear() } }) };
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: when the model is reset for `options`. Replacing the `options` array still resets the model to `null`, and the same reset still happens once while the component initializes, before the automatic selection of `selectOnFocus` with `autoOptionFocus`. That initial reset used to run only when `options` was bound; it now also runs for a `p-cascadeselect` that has no `[options]` binding at all, which sets its model to `null` instead of leaving it `undefined`. Values written by `ngModel` or a form control afterwards are kept, as before.

- **Removed**: the `selectionPath` property (dead — never read), the `$pcCascadeSelect` property (dead — nothing in the library read it; the private `CASCADESELECT_INSTANCE` token was removed with it), and the `onChanges()`, `onAfterContentInit()` and `onAfterViewChecked()` hooks. The `pTemplate` templates are resolved by `computed()`s and the host pass-through attributes are refreshed from `afterEveryRender()`.

## Breaking change: `CascadeSelectSub`

- **Changed**: every input (`selectId`, `activeOptionPath`, `optionDisabled`, `focusedOptionId`, `options`, `optionGroupChildren`, `optionTemplate`, `groupicon`, `level`, `optionLabel`, `optionValue`, `optionGroupLabel`, `dirty` and `root`) is now a signal input.
