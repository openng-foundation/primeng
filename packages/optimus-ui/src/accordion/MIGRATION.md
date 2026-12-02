## Breaking change: `Accordion`

- **Removed**: `styleClass` input of `Accordion` (`@deprecated` since v20.0.0; the native `class` attribute replaces it).

  **Before**
  ```html
  <p-accordion styleClass="custom-accordion" [styleClass]="accordionClass"></p-accordion>
  ```

  **After**
  ```html
  <p-accordion class="custom-accordion" [class]="accordionClass"></p-accordion>
  ```

  The `styleclass-to-class` migration (`ng update @openng/optimus-ui`) rewrites `styleClass`/`[styleClass]` to `class`/`[class]` on `p-accordion` automatically.

- **Removed**: `transitionOptions` input of `Accordion` (`@deprecated` since v21.0.0 and dead — nothing read it; the toggle animation is driven by `motionOptions`).

  **Before**
  ```html
  <p-accordion transitionOptions="300ms ease-in"></p-accordion>
  ```

  **After**
  ```html
  <p-accordion></p-accordion>
  ```

  Remove the binding; use `[motionOptions]` to customize the animation. The `remove-dead-inputs` migration (`ng update @openng/optimus-ui`) removes it from `p-accordion` automatically. `transitionOptions` is still an input of other components, so programmatic usages are not reported and need a manual check.

- **Removed**: `$pcAccordion`, `$pcAccordionPanel`, `$pcAccordionHeader` and `$pcAccordionContent` properties (dead — nothing in the library read them; each only exposed a parent of the same type injected through a private token, which was removed with it).

  **Before**
  ```ts
  const parent = accordion.$pcAccordion;
  ```

  **After**

  Delete the usage; there is no direct replacement. `AccordionHeader` and `AccordionContent` still expose their accordion and panel as `pcAccordion` and `pcAccordionPanel`. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `expandIcon` and `collapseIcon` of `Accordion` are now signal inputs, and `dataP` of `AccordionHeader` is now a `computed()`. Template bindings (`expandIcon="pi pi-plus"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

  **Before**
  ```ts
  const icon = accordion.expandIcon;
  ```

  **After**
  ```ts
  const icon = accordion.expandIcon();
  ```

  Reads on an `Accordion` instance (`.expandIcon` → `.expandIcon()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: the root pass-through attributes of `Accordion`, `AccordionPanel`, `AccordionHeader` and `AccordionContent` are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, which was removed from the four classes.
