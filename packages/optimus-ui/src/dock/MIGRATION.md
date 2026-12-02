## Breaking change: `Dock`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes).

  **Before**
  ```html
  <p-dock [model]="items" styleClass="my-dock"></p-dock>
  <p-dock [model]="items" [styleClass]="myClass"></p-dock>
  ```

  **After**
  ```html
  <p-dock [model]="items" class="my-dock"></p-dock>
  <p-dock [model]="items" [class]="myClass"></p-dock>
  ```

  This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-dock`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Removed**: `currentIndex` property and the `onItemMouseEnter()` / `onListMouseLeave()` methods (dead — `currentIndex` was written on hover but never read by the component, its template or its styles, and the two methods did nothing else; the `mouseenter`/`mouseleave` listeners that called them are gone from the template too).

  **Before**
  ```ts
  const hovered = dock.currentIndex;
  ```

  **After**

  Delete the usage; `Dock` no longer tracks the hovered item. To react to hover, bind `mouseenter`/`mouseleave` inside an `item` template. Those listeners also marked the view for check on every hover, so a `MenuItem` mutated in place (`visible`, `badge`, `disabled`) was picked up the next time the pointer moved over the dock; it no longer is — bind a new `model` array instead. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `mobileActive` signal (dead — it was only ever reset to `false` and never read).

  **Before**
  ```ts
  const mobile = dock.mobileActive();
  ```

  **After**
  ```ts
  const mobile = dock.queryMatches();
  ```

  `queryMatches()` is the signal that tells whether the viewport is under `breakpoint`. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `getItemProp()` method (dead — nothing in the library called it).

  **Before**
  ```ts
  const label = dock.getItemProp(processedItem, 'label');
  ```

  **After**
  ```ts
  const label = resolve(processedItem.item.label);
  ```

  `resolve` comes from `@openng/optimus-ui-utils`. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `$pcDock` property (dead — nothing in the library read it; it only exposed a parent `Dock` injected through the private `DOCK_INSTANCE` token, which was removed with it).

  **Before**
  ```ts
  const parent = dock.$pcDock;
  ```

  **After**

  Delete the usage; `Dock` no longer exposes a parent dock and there is no direct replacement. The closest member is `$parentInstance`, inherited from `BaseComponent`, which is the nearest enclosing Optimus UI component of any kind rather than specifically a dock. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `model`, `position`, `ariaLabel`, `ariaLabelledBy` and `breakpoint` are now signal inputs, `id` is now a `model()`, `focused`, `focusedOptionIndex`, `matchMediaListener` and `query` are now `signal()`s, and `focusedOptionId` and `_itemTemplate` are now `computed()`s. Template bindings (`[model]="items"`, `position="left"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the signal inputs can no longer be assigned (`id` is written with `.set()`).

  **Before**
  ```ts
  pt = { list: ({ instance }) => ({ class: instance.position === 'top' ? 'is-top' : 'is-other' }) };
  const id = dock.id;
  dock.focusedOptionIndex = 0;
  ```

  **After**
  ```ts
  pt = { list: ({ instance }) => ({ class: instance.position() === 'top' ? 'is-top' : 'is-other' }) };
  const id = dock.id();
  dock.focusedOptionIndex.set(0);
  ```

  Reads on a `Dock` instance (`.position` → `.position()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: `id` is a `model()` because the component still writes the generated `pn_id_…` fallback into it when none is bound. As a side effect `Dock` now has an `idChange` output and accepts `[(id)]`; this is a consequence of the conversion, not a supported feature.

- **Changed**: the `onAfterContentInit()` and `onAfterViewChecked()` hooks were removed from the class: the `pTemplate` item template is resolved by a `computed()`, so it now follows templates added or removed after content init, and the host and root pass-through attributes are refreshed from `afterEveryRender()`. That callback does not run during server-side rendering, so the `pt` host/root attributes are no longer part of the server-rendered HTML and are applied in the browser.

- **Fixed**: an item template declared with `pTemplate` is now rendered for items that have a `routerLink` as well. The router-link branch of the template only looked at the `#item` template, so `pTemplate="item"` was ignored for those items.

- **Changed**: the component no longer redeclares `cd`; `dock.cd` still resolves to the `ChangeDetectorRef` inherited from `BaseComponent`.
