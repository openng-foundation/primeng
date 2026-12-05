## Breaking change: `Inplace`

- **Removed**: `styleClass` input (`@deprecated` since v20.0.0; the native `class` attribute replaces it).

  **Before**
  ```html
  <p-inplace styleClass="custom-inplace" [styleClass]="inplaceClass"></p-inplace>
  ```

  **After**
  ```html
  <p-inplace class="custom-inplace" [class]="inplaceClass"></p-inplace>
  ```

  The `styleclass-to-class` migration (`ng update @openng/optimus-ui`) rewrites `styleClass`/`[styleClass]` to `class`/`[class]` on `p-inplace` automatically.

- **Removed**: `$pcInplace` property (dead — nothing in the library read it; it only exposed a parent `Inplace` injected through the private `INPLACE_INSTANCE` token, which was removed with it).

  **Before**
  ```ts
  const parent = inplace.$pcInplace;
  ```

  **After**

  Delete the usage; `Inplace` no longer exposes a parent inplace and there is no direct replacement. A component placed inside an `Inplace` that needs the instance can inject `PARENT_INSTANCE` from `@openng/optimus-ui/basecomponent`. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `hover` property (dead — it was only ever reset to `false` by `deactivate()` and never read).

  **Before**
  ```ts
  inplace.hover = false;
  ```

  **After**

  Delete the usage; there is no replacement. Usages are rare, so this is not suited to an automated codemod.

- **Changed**: `active` is now a signal input and no longer holds the displayed state. The displayed state lives in `_active`, a `linkedSignal()` that follows the `active` input and is switched by `activate()`/`deactivate()` (a click activation holds until the `active` input changes). Reading `inplace.active` from a `viewChild` used to return the live state and could be assigned; `inplace.active()` now only returns the bound input value. Template bindings (`[active]="true"`) are unchanged.

  **Before**
  ```ts
  const isOpen = inplace.active;
  inplace.active = true;
  ```

  **After**
  ```ts
  const isOpen = inplace._active();
  inplace.activate();
  ```

  Bind `[active]` from the parent or call `activate()`/`deactivate()` to change the state. Whether a read means the bound input or the displayed state needs manual judgment, so this is not suited to an automated codemod.

- **Changed**: `closable`, `disabled`, `preventClick`, `closeIcon` and `closeAriaLabel` are now signal inputs, and `_displayTemplate`, `_closeIconTemplate` and `_contentTemplate` are now `computed()`s. Template bindings (`[disabled]="true"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

  **Before**
  ```ts
  pt = { display: ({ instance }) => ({ 'data-disabled': instance.disabled }) };
  const label = inplace.closeAriaLabel;
  ```

  **After**
  ```ts
  pt = { display: ({ instance }) => ({ 'data-disabled': instance.disabled() }) };
  const label = inplace.closeAriaLabel();
  ```

  Reads on an `Inplace` instance (`.disabled` → `.disabled()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: the root pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, and the `pTemplate` content is resolved by `computed()`s instead of `onAfterContentInit()`. Both hooks were removed from the class.
