## Breaking change: `ScrollPanel`

- **Removed**: `styleClass` input (`@deprecated` since v20.0.0; the native `class` attribute replaces it).

  **Before**
  ```html
  <p-scrollpanel styleClass="custom-panel" [styleClass]="panelClass"></p-scrollpanel>
  ```

  **After**
  ```html
  <p-scrollpanel class="custom-panel" [class]="panelClass"></p-scrollpanel>
  ```

  The `styleclass-to-class` migration (`ng update @openng/optimus-ui`) rewrites `styleClass`/`[styleClass]` to `class`/`[class]` on `p-scrollpanel`, `p-scrollPanel` and `p-scroll-panel` automatically.

- **Removed**: `$pcScrollPanel` property (dead — nothing in the library read it; it only exposed a parent `ScrollPanel` injected through the private `SCROLLPANEL_INSTANCE` token, which was removed with it).

  **Before**
  ```ts
  const parent = scrollPanel.$pcScrollPanel;
  ```

  **After**

  Delete the usage; `ScrollPanel` no longer exposes a parent scroll panel and there is no direct replacement. A component placed inside a `ScrollPanel` that needs the instance can inject `PARENT_INSTANCE` from `@openng/optimus-ui/basecomponent`. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `step` is now a signal input, `_contentTemplate` is now a `computed()`, and `scrollXRatio`, `scrollYRatio`, `initialized`, `lastPageX`, `lastPageY`, `isXBarClicked`, `isYBarClicked`, `lastScrollLeft`, `lastScrollTop`, `orientation`, `timer` and the listener handles (`windowResizeListener`, `contentScrollListener`, `mouseEnterListener`, `xBarMouseDownListener`, `yBarMouseDownListener`, `documentMouseMoveListener`, `documentMouseUpListener`) are now `signal()`s. Template bindings (`[step]="10"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and `step` can no longer be assigned.

  **Before**
  ```ts
  pt = { barX: ({ instance }) => ({ 'data-orientation': instance.orientation }) };
  const step = scrollPanel.step;
  ```

  **After**
  ```ts
  pt = { barX: ({ instance }) => ({ 'data-orientation': instance.orientation() }) };
  const step = scrollPanel.step();
  ```

  Reads on a `ScrollPanel` instance (`.orientation` → `.orientation()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: the scroll bars are initialized from `afterNextRender()` instead of `onAfterViewInit()`, the root pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, the `pTemplate` content is resolved by a `computed()` instead of `onAfterContentInit()`, and `contentId` is assigned at declaration instead of in `onInit()`. The four hooks were removed from the class. Use `refresh()` to reposition the bars by hand.
