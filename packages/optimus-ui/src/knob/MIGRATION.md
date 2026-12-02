## Breaking change: `Knob`

- **Removed**: `styleClass` input (`@deprecated` since v20.0.0; the native `class` attribute replaces it).

  **Before**
  ```html
  <p-knob styleClass="custom-knob" [styleClass]="knobClass"></p-knob>
  ```

  **After**
  ```html
  <p-knob class="custom-knob" [class]="knobClass"></p-knob>
  ```

  The `styleclass-to-class` migration (`ng update @openng/optimus-ui`) rewrites `styleClass`/`[styleClass]` to `class`/`[class]` on `p-knob` automatically.

- **Removed**: `$pcKnob` property (dead — nothing in the library read it; it only exposed a parent `Knob` injected through the private `KNOB_INSTANCE` token, which was removed with it).

  **Before**
  ```ts
  const parent = knob.$pcKnob;
  ```

  **After**

  Delete the usage; `Knob` no longer exposes a parent knob and there is no direct replacement. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `ariaLabel`, `ariaLabelledBy`, `tabindex`, `valueColor`, `rangeColor`, `textColor`, `valueTemplate`, `size`, `min`, `max`, `step`, `strokeWidth`, `showValue` and `readonly` are now signal inputs, the `_value` getter is now a `computed()`, and the window listener handles (`windowMouseMoveListener`, `windowMouseUpListener`, `windowTouchMoveListener`, `windowTouchEndListener`) are now `signal()`s. Template bindings (`[min]="0"`, `[size]="150"`, `[(ngModel)]="value"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

  **Before**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.readonly ? 'is-readonly' : '' }) };
  const current = knob._value;
  const max = knob.max;
  ```

  **After**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.readonly() ? 'is-readonly' : '' }) };
  const current = knob._value();
  const max = knob.max();
  ```

  Reads on a `Knob` instance (`.max` → `.max()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: `rangePath`, `valuePath`, `zeroRadians`, `valueRadians`, `minX`, `minY`, `maxX`, `maxY`, `zeroX`, `zeroY`, `valueX`, `valueY`, `largeArc`, `sweep` and `valueToDisplay` are now `computed()`s instead of methods. They are still called the same way (`knob.valuePath()`), but they can no longer be overridden or spied on as methods.

- **Changed**: the root pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, which was removed from the class.
