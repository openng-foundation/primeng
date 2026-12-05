## Breaking change: `Tree`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes).

    **Before**

    ```html
    <p-tree [value]="nodes" styleClass="w-full"></p-tree> <p-tree [value]="nodes" [styleClass]="myClass"></p-tree>
    ```

    **After**

    ```html
    <p-tree [value]="nodes" class="w-full"></p-tree> <p-tree [value]="nodes" [class]="myClass"></p-tree>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-tree` (and leaves `p-treetable` and `p-treeselect` alone). A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Removed**: `$pcTree` property on `Tree` and `$pcTreeNode` property on `UITreeNode` (dead — nothing in the library read them; they only exposed a parent instance injected through the private `TREE_INSTANCE` / `TREENODE_INSTANCE` tokens, which were removed with them).

    **Before**

    ```ts
    const parent = tree.$pcTree;
    ```

    **After**

    Delete the usage; there is no direct replacement. The closest member is `$parentInstance`, inherited from `BaseComponent`, which is the nearest enclosing Optimus UI component of any kind. Inside a node, the owning tree is still available as `treeNode.tree`. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `dragStartSubscription` and `dragStopSubscription` properties (superseded — the two `TreeDragDropService` subscriptions are now tied to the component's lifetime with `takeUntilDestroyed()`, so there is no handle left to keep).

    **Before**

    ```ts
    tree.dragStartSubscription?.unsubscribe();
    ```

    **After**

    Delete the usage; the subscriptions end when the tree is destroyed. To stop a tree from reacting to drags earlier, set `[droppableNodes]="false"`.

- **Changed**: every input of `Tree` (`value`, `selectionMode`, `loadingMode`, `contextMenu`, `contextMenuSelectionMode`, `draggableScope`, `droppableScope`, `draggableNodes`, `droppableNodes`, `metaKeySelection`, `propagateSelectionUp`, `propagateSelectionDown`, `loading`, `loadingIcon`, `emptyMessage`, `ariaLabel`, `togglerAriaLabel`, `ariaLabelledBy`, `validateDrop`, `filter`, `filterInputAutoFocus`, `filterBy`, `filterMode`, `filterOptions`, `filterPlaceholder`, `filteredNodes`, `filterLocale`, `scrollHeight`, `lazy`, `virtualScroll`, `virtualScrollItemSize`, `virtualScrollOptions`, `indentation`, `_templateMap`, `trackBy`, `highlightOnSelect`) and of `UITreeNode` (`rowNode`, `node`, `parentNode`, `root`, `index`, `firstChild`, `lastChild`, `level`, `indentation`, `itemSize`, `loadingMode`) is now a signal input. On `Tree`, `serializedValue`, `nodeTouched`, `dragNodeTree`, `dragNode`, `dragNodeSubNodes`, `dragNodeIndex`, `dragNodeScope` and `dragHover` are now `signal()`s, and `_headerTemplate`, `_emptyTemplate`, `_footerTemplate`, `_loaderTemplate`, `_togglerIconTemplate`, `_checkboxIconTemplate`, `_loadingIconTemplate`, `_filterIconTemplate` and `_filterTemplate` are now `computed()`s. On `UITreeNode`, `timeout` is now a `signal()`. Template bindings (`[filter]="true"`, `selectionMode="checkbox"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the signal inputs can no longer be assigned. The state signals are written with `.set()`; a plain assignment on an untyped receiver would silently replace the signal.

    **Before**

    ```ts
    pt = { root: ({ instance }) => ({ class: instance.loading ? 'is-loading' : '' }) };
    const mode = tree.selectionMode;
    const rows = tree.serializedValue;
    const same = tree.trackBy(0, node);
    tree.loading = true;
    ```

    **After**

    ```ts
    pt = { root: ({ instance }) => ({ class: instance.loading() ? 'is-loading' : '' }) };
    const mode = tree.selectionMode();
    const rows = tree.serializedValue();
    const same = tree.trackBy()(0, node);
    ```

    ```html
    <p-tree [value]="nodes" [loading]="loading"></p-tree>
    ```

    Reads on a `Tree` or `UITreeNode` instance (`.selectionMode` → `.selectionMode()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe. Note that `trackBy` holds a function, so calling it takes two pairs of parentheses.

- **Changed**: the three inputs the tree used to overwrite itself now each have a writable companion, and the input keeps the value the parent bound. `value` (replaced by the tree when a node is dropped on an empty tree) is mirrored by `_value`, `filteredNodes` (replaced on every filter run) by `_filteredNodes`, and `filterOptions` (replaced in `onInit()` by the tree's own `{ filter, reset }` callbacks) by `_filterOptions`. Each companion is a `linkedSignal()`: it follows the input and takes the input's value again whenever the parent binds a new one.

    | Old read             | Meaning                                   | Read instead            |
    | -------------------- | ----------------------------------------- | ----------------------- |
    | `tree.value`         | nodes the tree renders                    | `tree._value()`         |
    | `tree.filteredNodes` | result of the active filter               | `tree._filteredNodes()` |
    | `tree.filterOptions` | callbacks handed to the `filter` template | `tree._filterOptions()` |

    **Before**

    ```ts
    const visible = tree.filteredNodes ?? tree.value;
    tree.filteredNodes = null;
    ```

    **After**

    ```ts
    const visible = tree._filteredNodes() ?? tree._value();
    tree._filteredNodes.set(null);
    ```

    `tree.value()`, `tree.filteredNodes()` and `tree.filterOptions()` still exist and return what the parent bound. Which of the two a read means depends on the call site, so this needs manual judgment and is not suited to an automated codemod.

- **Changed**: `_templateMap` is no longer rewritten by the tree. When the tree has `pTemplate` templates of its own, the map of node templates is now built in the new `$templateMap` `computed()`, which falls back to the `_templateMap` input when there are none; `getTemplateForNode()` reads `$templateMap()`. Code that read `tree._templateMap` to get the templates declared inside the tree must read `tree.$templateMap()`.

- **Changed**: `updateSerializedValue()` now builds the rows in a new array and sets `serializedValue` once, instead of emptying the existing array and pushing into it; `serializeNodes()` gained an optional fifth parameter for the array to fill (defaulting to the current `serializedValue()`). A reference to the previous array is therefore no longer updated in place; read `serializedValue()` again.

- **Changed**: the `onChanges()`, `onAfterContentInit()`, `onAfterViewChecked()` and `onDestroy()` hooks were removed from the class. Re-serializing the nodes (and re-applying an active filter) when `value` changes now happens in an `effect()`, so it runs during the change detection that follows the binding change rather than synchronously inside `ngOnChanges`; the `pTemplate` templates are resolved by `computed()`s, so they now follow templates added or removed after content init; and the host and root pass-through attributes are refreshed from `afterEveryRender()`. That callback does not run during server-side rendering, so the `pt` host/root attributes are no longer part of the server-rendered HTML and are applied in the browser.

- **Changed**: the `drop`, `dragover`, `dragenter` and `dragleave` handlers moved from `@HostListener` decorators to the component's `host` metadata. They are bound to the same events with the same arguments, so nothing changes for templates; only tooling that reads the `@HostListener` decorators from the class is affected.
