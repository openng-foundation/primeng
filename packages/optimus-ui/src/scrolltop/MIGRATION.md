## Breaking change: `ScrollTop`

- **Removed**: `showTransitionOptions` and `hideTransitionOptions` inputs (`@deprecated` since v21.0.0 and dead — nothing read them; the show/hide animation is driven by `motionOptions`).

  **Before**
  ```html
  <p-scrolltop showTransitionOptions=".3s" hideTransitionOptions=".3s"></p-scrolltop>
  ```

  **After**
  ```html
  <p-scrolltop></p-scrolltop>
  ```

  Remove the bindings; use `[motionOptions]` to customize the animation. The `remove-dead-inputs` migration (`ng update @openng/optimus-ui`) removes these bindings from `p-scrolltop`, `p-scrollTop` and `p-scroll-top` automatically and reports programmatic usages for manual review.

- **Removed**: `$pcScrollTop` property (dead — nothing in the library read it; it only exposed a parent `ScrollTop` injected through the private `SCROLLTOP_INSTANCE` token, which was removed with it).

  **Before**
  ```ts
  const parent = scrollTop.$pcScrollTop;
  ```

  **After**

  Delete the usage; `ScrollTop` no longer exposes a parent scroll-top and there is no direct replacement. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `_icon` property (the backing field of the `icon` input, which is now a signal input).

  **Before**
  ```ts
  const icon = scrollTop._icon;
  ```

  **After**
  ```ts
  const icon = scrollTop.icon();
  ```

- **Changed**: `styleClass`, `style`, `target`, `threshold`, `icon`, `behavior`, `buttonAriaLabel` and `buttonProps` are now signal inputs, `_iconTemplate` is now a `computed()`, and `documentScrollListener`, `parentScrollListener` and `overlay` are now `signal()`s. Template bindings (`[threshold]="x"`, `target="parent"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

  **Before**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.target === 'parent' ? 'is-sticky' : '' }) };
  const threshold = scrollTop.threshold;
  scrollTop.target = 'parent';
  ```

  **After**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.target() === 'parent' ? 'is-sticky' : '' }) };
  const threshold = scrollTop.threshold();
  // bind the target in the template instead: target="parent"
  ```

  Reads on a `ScrollTop` instance (`.threshold` → `.threshold()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: the root pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, and the `pTemplate="icon"` template is resolved by a `computed()` instead of `onAfterContentInit()`. Both hooks were removed from the class.
