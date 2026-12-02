## Breaking change: `Steps`

- **Changed**: `activeIndex`, `model`, `readonly`, `style`, `styleClass` and `exact` are now signal inputs. Template bindings (`[model]="items"`, `[(activeIndex)]="index"`, `[readonly]="false"`) are unchanged, but reading them from code now requires a call, including inside `pt` callbacks that receive `instance`, and they can no longer be assigned.

  **Before**
  ```ts
  const index = steps.activeIndex;
  const items = steps.model;
  steps.activeIndex = 2;
  ```

  **After**
  ```ts
  const index = steps.activeIndex();
  const items = steps.model();
  // bind the index in the template instead: [activeIndex]="2"
  ```

  Reads on a `Steps` instance (`.activeIndex` → `.activeIndex()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: the subscription to the router events is created at declaration instead of in the `onInit()` hook, which was removed from the class. `subscription` is therefore always defined.
