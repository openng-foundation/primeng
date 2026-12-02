## Breaking change: `InputOtp`

- **Removed**: `$pcInputOtp` property (dead — nothing in the library read it; it only exposed a parent `InputOtp` injected through the private `INPUTOTP_INSTANCE` token, which was removed with it).

  **Before**
  ```ts
  const parent = inputOtp.$pcInputOtp;
  ```

  **After**

  Delete the usage; `InputOtp` no longer exposes a parent input and there is no direct replacement. A component placed inside an `InputOtp` template that needs the instance can inject `PARENT_INSTANCE` from `@openng/optimus-ui/basecomponent`. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `readonly`, `tabindex`, `length`, `styleClass`, `mask`, `integerOnly` and `autofocus` are now signal inputs, `tokens` and `value` are now `signal()`s, and `inputMode`, `inputType` and `_inputTemplate` are now `computed()`s. Template bindings (`[length]="6"`, `[mask]="true"`, `[(ngModel)]="value"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

  **Before**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.length === 6 ? 'is-long' : '' }) };
  const tokens = inputOtp.tokens;
  ```

  **After**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.length() === 6 ? 'is-long' : '' }) };
  const tokens = inputOtp.tokens();
  ```

  `tokens()` returns a new array on every change, so keep reading the signal instead of holding on to an array. Reads on an `InputOtp` instance (`.tokens` → `.tokens()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: the `readonly` input is typed `boolean | undefined`. It was declared `boolean` without a default, so it already was `undefined` until bound.

- **Changed**: the `pTemplate` input template is resolved by a `computed()` instead of `onAfterContentInit()`, and the root pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`. Both hooks were removed from the class.
