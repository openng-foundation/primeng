## Breaking change: `AnimateOnScroll`

- **Changed**: `enterClass`, `leaveClass`, `root`, `rootMargin`, `threshold` and `once` are now signal inputs, `options` is now a `computed()`, and `observer`, `resetObserver`, `isObserverActive`, `animationState` and `animationEndListener` are now `signal()`s. Template bindings (`pAnimateOnScroll`, `[enterClass]="x"`, `[once]="true"`) are unchanged, but reading these members from code now requires a call, and the inputs and `options` can no longer be assigned.

  **Before**
  ```ts
  const threshold = animateOnScroll.options.threshold;
  const once = animateOnScroll.once;
  const state = animateOnScroll.animationState;
  animateOnScroll.observer?.disconnect();
  ```

  **After**
  ```ts
  const threshold = animateOnScroll.options().threshold;
  const once = animateOnScroll.once();
  const state = animateOnScroll.animationState();
  animateOnScroll.observer()?.disconnect();
  ```

  Reads on an `AnimateOnScroll` instance (`.once` → `.once()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: the IntersectionObserver is now bound from `afterNextRender()` instead of the `onAfterViewInit()` hook, which was removed. It still runs once, in the browser only, after the element is rendered.

  **Before**
  ```ts
  animateOnScroll.onAfterViewInit();
  ```

  **After**
  ```ts
  animateOnScroll.bindIntersectionObserver();
  ```

  Calling the hook by hand is rare and the right replacement depends on why it was called, so this is not suited to an automated codemod.
