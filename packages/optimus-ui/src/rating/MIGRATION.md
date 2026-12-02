## Breaking change: `Rating`

- **Removed**: `$pcRating` property (dead — nothing in the library read it; it only exposed a parent `Rating` injected through the private `RATING_INSTANCE` token, which was removed with it).

  **Before**
  ```ts
  const parent = rating.$pcRating;
  ```

  **After**

  Delete the usage; `Rating` no longer exposes a parent rating and there is no direct replacement. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `getIconTemplate()` method and `isCustomIcon` getter (dead — nothing in the component, its template or the library called them).

  **Before**
  ```ts
  const template = rating.getIconTemplate(index);
  const custom = rating.isCustomIcon;
  ```

  **After**
  ```ts
  const template = index < (rating.value() ?? 0) ? rating.onIconTemplate() || rating._onIconTemplate() : rating.offIconTemplate() || rating._offIconTemplate();
  const custom = !!(rating.onIconTemplate() || rating._onIconTemplate() || rating.offIconTemplate() || rating._offIconTemplate());
  ```

  Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `readonly`, `stars`, `iconOnClass`, `iconOnStyle`, `iconOffClass`, `iconOffStyle` and `autofocus` are now signal inputs, `value` and `isFocusVisibleItem` are now `signal()`s, and `starsArray`, `dataP`, `_onIconTemplate` and `_offIconTemplate` are now `computed()`s. Template bindings (`[stars]="10"`, `[readonly]="true"`, `[(ngModel)]="value"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

  **Before**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.value > 2 ? 'is-high' : 'is-low' }) };
  const stars = rating.stars;
  ```

  **After**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.value() > 2 ? 'is-high' : 'is-low' }) };
  const stars = rating.stars();
  ```

  Reads on a `Rating` instance (`.value` → `.value()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: `starsArray` is derived from `stars` by a `computed()`, so it now follows later changes of `stars`; it used to be built once in `onInit()`. `nameattr` is assigned at declaration. The `onInit()`, `onAfterContentInit()` and `onAfterViewChecked()` hooks were removed from the class: the `pTemplate` icons are resolved by `computed()`s and the root pass-through attributes are refreshed from `afterEveryRender()`.
