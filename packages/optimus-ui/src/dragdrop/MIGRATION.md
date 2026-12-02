## Breaking change: `Draggable` and `Droppable`

- **Removed**: `_pDraggableDisabled` property of `Draggable` and `_pDroppableDisabled` property of `Droppable` (the backing fields of the `pDraggableDisabled` and `pDroppableDisabled` inputs, which are now signal inputs).

  **Before**
  ```ts
  const disabled = draggable._pDraggableDisabled;
  ```

  **After**
  ```ts
  const disabled = draggable.pDraggableDisabled();
  ```

- **Changed**: on `Draggable`, `scope` (bound as `pDraggable`), `dragEffect`, `dragHandle` and `pDraggableDisabled` are now signal inputs, and `handle`, `dragListener`, `mouseDownListener` and `mouseUpListener` are now `signal()`s. On `Droppable`, `scope` (bound as `pDroppable`), `dropEffect` and `pDroppableDisabled` are now signal inputs, and `dragOverListener` is now a `signal()`. Template bindings (`pDraggable="scope"`, `[pDroppableDisabled]="true"`) are unchanged, but reading these members from code now requires a call, and the inputs can no longer be assigned.

  **Before**
  ```ts
  const scope = draggable.scope;
  draggable.pDraggableDisabled = true;
  ```

  **After**
  ```ts
  const scope = draggable.scope();
  // bind it in the template instead: [pDraggableDisabled]="true"
  ```

  Reads on a `Draggable` or `Droppable` instance (`.scope` → `.scope()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: the listeners that follow `pDraggableDisabled` and `pDroppableDisabled` are bound and unbound from an `effect()`, which replaces the input setters and the `ngAfterViewInit()` hooks. The hooks were removed from both classes.
