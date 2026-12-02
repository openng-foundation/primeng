## Breaking change: `Breadcrumb`

- **Changed**: `model`, `style`, `styleClass`, `home`, `homeAriaLabel`, `ariaLabel` and `ariaLabelledBy` are now signal inputs, and `_itemTemplate` and `_separatorTemplate` are now `computed()`s. Template bindings (`[model]="items"`, `[home]="home"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

  **Before**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.model?.length ? 'has-items' : '' }) };
  const home = breadcrumb.home;
  breadcrumb.model = items;
  ```

  **After**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.model()?.length ? 'has-items' : '' }) };
  const home = breadcrumb.home();
  // bind the model in the template instead: [model]="items"
  ```

  Reads on a `Breadcrumb` instance (`.model` → `.model()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: the `pTemplate` item and separator templates are resolved by `computed()`s instead of `onAfterContentInit()`, and the host pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`. Both hooks were removed from the class.
