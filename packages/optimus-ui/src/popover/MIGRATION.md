## Breaking change: `Popover`

- **Removed**: `showTransitionOptions` and `hideTransitionOptions` inputs (`@deprecated` since v21.0.0 and dead — nothing read them; the show/hide animation is driven by `motionOptions`).

  **Before**
  ```html
  <p-popover showTransitionOptions=".3s" hideTransitionOptions=".3s"></p-popover>
  ```

  **After**
  ```html
  <p-popover></p-popover>
  ```

  Remove the bindings; use `[motionOptions]` to customize the animation. The `remove-dead-inputs` migration (`ng update @openng/optimus-ui`) removes these bindings from `p-popover` automatically and reports programmatic usages for manual review.

- **Removed**: `$pcPopover` property (dead — nothing in the library read it; it only exposed a parent `Popover` injected through the private `POPOVER_INSTANCE` token, which was removed with it) and `willHide` property (dead — never assigned or read).

  **Before**
  ```ts
  const parent = popover.$pcPopover;
  ```

  **After**

  Delete the usage; there is no direct replacement. A component placed inside a `Popover` that needs the instance can inject `PARENT_INSTANCE` from `@openng/optimus-ui/basecomponent`. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `ariaLabel`, `ariaLabelledBy`, `dismissable`, `style`, `styleClass`, `autoZIndex`, `ariaCloseLabel`, `baseZIndex` and `focusOnShow` are now signal inputs, `_contentTemplate` is now a `computed()`, and `container`, `overlayVisible`, `render`, `selfClick`, `target`, `scrollHandler`, `documentClickListener`, `documentResizeListener`, `destroyCallback`, `overlayEventListener` and `overlaySubscription` are now `signal()`s. Template bindings (`[dismissable]="false"`, `[style]="{ width: '20rem' }"`) and the `toggle()`, `show()` and `hide()` methods are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

  **Before**
  ```ts
  if (popover.overlayVisible) {
      popover.hide();
  }
  const panel = popover.container;
  ```

  **After**
  ```ts
  if (popover.overlayVisible()) {
      popover.hide();
  }
  const panel = popover.container();
  ```

  Reads on a `Popover` instance (`.overlayVisible` → `.overlayVisible()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: the `pTemplate` content is resolved by a `computed()` instead of `onAfterContentInit()`, and the host pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`. Both hooks were removed from the class.
