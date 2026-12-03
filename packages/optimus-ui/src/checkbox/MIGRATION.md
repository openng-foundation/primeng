## Breaking change: `Checkbox`

- **Removed**: `styleClass` input (deprecated since v20.0.0 — the host class comes from the native `class` attribute).

  **Before**
  ```html
  <p-checkbox [(ngModel)]="checked" [binary]="true" styleClass="my-checkbox" />
  <p-checkbox [(ngModel)]="checked" [binary]="true" [styleClass]="checkboxClass" />
  ```

  **After**
  ```html
  <p-checkbox [(ngModel)]="checked" [binary]="true" class="my-checkbox" />
  <p-checkbox [(ngModel)]="checked" [binary]="true" [class]="checkboxClass" />
  ```

  Automated by the `styleclass-to-class` `ng update` migration for `p-checkbox`, `p-checkBox` and `p-check-box`.

- **Removed**: `autofocus` input (dead — it was declared but never read; the input element was never focused on load).

  **Before**
  ```html
  <p-checkbox [(ngModel)]="checked" [binary]="true" autofocus />
  ```

  **After**

  Remove the binding. To focus the checkbox, call `focus()` on the `Checkbox` instance or place the `pAutoFocus` directive on an element you control. Template bindings are removed automatically by the `remove-dead-inputs` `ng update` migration; programmatic usages are not reported, since `autofocus` is a live input on other components.

- **Removed**: `$pcCheckbox` property (dead — nothing in the library read it; it exposed a parent `Checkbox` injected through the private `CHECKBOX_INSTANCE` token, which was removed with it). There is no replacement; usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `hostName`, `value`, `binary`, `ariaLabelledBy`, `ariaLabel`, `tabindex`, `inputId`, `inputStyle`, `inputClass`, `indeterminate`, `formControl`, `checkboxIcon`, `readonly`, `trueValue` and `falseValue` are now signal inputs; `_checkboxIconTemplate` is now a `computed()`, `focused` is a `signal()` and `_indeterminate` is a `linkedSignal()` that follows the `indeterminate` input. Template bindings (`[binary]="x"`, `[indeterminate]="x"`, ...) are unchanged, but reading them from code now requires a call, including inside `pt` callbacks that receive `instance`.

  **Before**
  ```ts
  pt = { root: ({ instance }) => ({ 'data-binary': instance.binary, class: instance.readonly ? 'is-readonly' : '' }) };
  const isBinary = checkbox.binary;
  ```

  **After**
  ```ts
  pt = { root: ({ instance }) => ({ 'data-binary': instance.binary(), class: instance.readonly() ? 'is-readonly' : '' }) };
  const isBinary = checkbox.binary();
  ```

  Reads on a `Checkbox` instance (`.binary` → `.binary()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.
