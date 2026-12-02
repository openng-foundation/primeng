## Breaking change: `StyleClass`

- **Removed**: `eventListener`, `_enterClass` and `_leaveClass` properties (dead — nothing in the directive or the library ever assigned them; `eventListener` was only checked on destroy).

  **Before**
  ```ts
  const listener = styleClass.eventListener;
  ```

  **After**

  Delete the usage; these members never held a value and there is no replacement. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `selector` (bound as `pStyleClass`), `enterFromClass`, `enterActiveClass`, `enterToClass`, `leaveFromClass`, `leaveActiveClass`, `leaveToClass`, `hideOnOutsideClick`, `toggleClass`, `hideOnEscape`, `hideOnResize` and `resizeSelector` are now signal inputs, and `target`, `animating`, `documentClickListener`, `documentKeydownListener`, `windowResizeListener`, `resizeObserver`, `enterListener`, `leaveListener` and `_resizeTarget` are now `signal()`s. Template bindings (`pStyleClass="@next"`, `enterActiveClass="fadein"`, `[hideOnOutsideClick]="true"`) are unchanged, but reading these members from code now requires a call, and the inputs can no longer be assigned.

  **Before**
  ```ts
  const target = styleClass.target;
  const animating = styleClass.animating;
  styleClass.selector = '.panel';
  ```

  **After**
  ```ts
  const target = styleClass.target();
  const animating = styleClass.animating();
  // bind the selector in the template instead: pStyleClass=".panel"
  ```

  Reads on a `StyleClass` instance (`.target` → `.target()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.
