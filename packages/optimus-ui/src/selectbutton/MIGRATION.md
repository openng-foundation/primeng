## Breaking change: `SelectButton`

- **Removed**: `$pcSelectButton` property (dead — nothing in the library read it; it only exposed a parent `SelectButton` injected through the private `SELECTBUTTON_INSTANCE` token, which was removed with it).

  **Before**
  ```ts
  const parent = selectButton.$pcSelectButton;
  ```

  **After**

  Delete the usage; `SelectButton` no longer exposes a parent select button and there is no direct replacement. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `options`, `optionLabel`, `optionValue`, `optionDisabled`, `unselectable`, `tabindex`, `multiple`, `allowEmpty`, `styleClass`, `ariaLabelledBy`, `dataKey` and `autofocus` are now signal inputs, `value` and `focusedIndex` are now `signal()`s, and `equalityKey`, `dataP`, `getAllowEmpty` and `_itemTemplate` are now `computed()`s. Template bindings (`[options]="items"`, `[multiple]="true"`, `[(ngModel)]="value"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

  **Before**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.value ? 'has-value' : '' }) };
  const options = selectButton.options;
  selectButton.multiple = true;
  ```

  **After**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.value() ? 'has-value' : '' }) };
  const options = selectButton.options();
  // bind it in the template instead: [multiple]="true"
  ```

  Reads on a `SelectButton` instance (`.value` → `.value()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: binding `unselectable` no longer writes to `allowEmpty`. The value the component actually applies is exposed as `$allowEmpty()`: it follows whichever of `unselectable` and `allowEmpty` changed last, as the `unselectable` setter did, and is `allowEmpty` when `unselectable` is not bound.

  **Before**
  ```ts
  selectButton.unselectable = true;
  const canClear = selectButton.allowEmpty; // false
  ```

  **After**
  ```ts
  // with [unselectable]="true" bound in the template
  const canClear = selectButton.$allowEmpty(); // false
  ```

  `allowEmpty()` now only returns the bound input. Code that read `allowEmpty` to know whether the selection can be cleared has to read `$allowEmpty()` instead; this needs manual judgment, so it is not suited to an automated codemod.

- **Changed**: the `pTemplate` item template is resolved by a `computed()` instead of `onAfterContentInit()`, and the root pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`. Both hooks were removed from the class.
