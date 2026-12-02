## Breaking change: `SpeedDial`

- **Removed**: `isClickableRouterLink()` method (dead — nothing in the component, its template or the library called it; `SpeedDial` items are rendered as buttons and never as router links). The unused `RouterModule` import went with it.

  **Before**
  ```ts
  const clickable = speedDial.isClickableRouterLink(item);
  ```

  **After**
  ```ts
  const clickable = item.routerLink && !speedDial.disabled() && !item.disabled;
  ```

  Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `$pcSpeedDial` property (dead — nothing in the library read it; it only exposed a parent `SpeedDial` injected through the private `SPEED_DIAL_INSTANCE` token, which was removed with it).

  **Before**
  ```ts
  const parent = speedDial.$pcSpeedDial;
  ```

  **After**

  Delete the usage; `SpeedDial` no longer exposes a parent speed dial and there is no direct replacement. The closest member is `$parentInstance`, inherited from `BaseComponent`, which is the nearest enclosing Optimus UI component of any kind rather than specifically a speed dial. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `visible` and the `visibleChange` output are now a single `model()`. Template bindings (`[visible]`, `(visibleChange)`, `[(visible)]`) are unchanged, but the `_visible` backing field is gone, `visible` is read with a call and written with `.set()`, and `visibleChange` is no longer a class member: it cannot be emitted by hand, and a programmatic `speedDial.visibleChange.subscribe(...)` becomes `speedDial.visible.subscribe(...)`.

  **Before**
  ```ts
  if (!speedDial.visible) {
      speedDial.visible = true;
  }
  ```

  **After**
  ```ts
  if (!speedDial.visible()) {
      speedDial.visible.set(true);
  }
  ```

  Four behaviours follow from the conversion:

  - `visibleChange` fires on every write to `visible` and only when the value actually changes, so calling `show()` on an already open speed dial (or `hide()` on a closed one) still emits `onVisibleChange` and `onShow`/`onHide` but no longer re-emits `visibleChange`.
  - A `(visibleChange)` handler now runs after the state is written, so it sees the new `visible()` value; it used to run just before. `onVisibleChange` still fires before the write.
  - The document click listener that the `visible` setter used to bind or unbind is now handled by an `effect()`. Nothing changes for a `[visible]` binding, but a programmatic write (`speedDial.visible.set(true)`) no longer binds it synchronously: it is bound when the effect is flushed, during the next change detection. `show()` and `hide()` still bind and unbind it synchronously.
  - That effect reads `hideOnClickOutside` once every input is set, where the setter read it at the moment `visible` was assigned. With `[visible]="true"` placed before `[hideOnClickOutside]="false"` on the tag, the listener used to be bound anyway; it no longer is.

- **Changed**: `model`, `style`, `className`, `direction`, `transitionDelay`, `type`, `radius`, `mask`, `disabled`, `hideOnClickOutside`, `buttonStyle`, `buttonClassName`, `maskStyle`, `maskClassName`, `showIcon`, `hideIcon`, `rotateAnimation`, `ariaLabel`, `ariaLabelledBy`, `tooltipOptions` and `buttonProps` are now signal inputs, `id` is now a `model()`, `focused`, `isItemClicked` and `documentClickListener` are now `signal()`s, and `focusedOptionId`, `buttonIconClass`, `_buttonTemplate`, `_itemTemplate` and `_iconTemplate` are now `computed()`s. Template bindings (`[model]="items"`, `direction="up"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the signal inputs can no longer be assigned (`id` is written with `.set()`).

  **Before**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.visible ? 'is-open' : 'is-closed' }) };
  const id = speedDial.id;
  const icon = speedDial.buttonIconClass;
  ```

  **After**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.visible() ? 'is-open' : 'is-closed' }) };
  const id = speedDial.id();
  const icon = speedDial.buttonIconClass();
  ```

  Reads on a `SpeedDial` instance (`.direction` → `.direction()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: `tooltipOptions` and `buttonProps` were declared without a default and typed as always defined; as signal inputs they are typed `TooltipOptions | undefined` and `ButtonProps | undefined`, which is what they already held at runtime when unbound.

- **Changed**: `id` is a `model()` because the component still writes the generated `pn_id_…` fallback into it when none is bound. As a side effect `SpeedDial` now has an `idChange` output and accepts `[(id)]`; this is a consequence of the conversion, not a supported feature.

- **Changed**: the `onAfterContentInit()`, `onAfterViewInit()` and `onAfterViewChecked()` hook overrides were removed from the class (the no-op hooks inherited from `BaseComponent` remain callable): the `pTemplate` button, item and icon templates are resolved by `computed()`s, so they now follow templates added or removed after content init; the `--item-diff-x`/`--item-diff-y` measurement for the non-linear types runs from `afterNextRender()`; and the host pass-through attributes are refreshed from `afterEveryRender()`. Those callbacks do not run during server-side rendering, so the `pt` host attributes are no longer part of the server-rendered HTML and are applied in the browser.
