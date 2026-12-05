## Breaking change: `PickList`

- **Removed**: `$pcPickList` property (dead — nothing in the library read it; it only exposed a parent `PickList` injected through the private `PICKLIST_INSTANCE` token, which was removed with it).

    **Before**

    ```ts
    const parent = pickList.$pcPickList;
    ```

    **After**

    Delete the usage; there is no direct replacement. The closest member is `$parentInstance`, inherited from `BaseComponent`, which is the nearest enclosing Optimus UI component of any kind. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `window` property (dead — declared but never assigned or read) and `_breakpoint` (superseded — it was the backing field of the `breakpoint` input).

    **Before**

    ```ts
    const breakpoint = pickList._breakpoint;
    ```

    **After**

    ```ts
    const breakpoint = pickList.breakpoint();
    ```

- **Changed**: every input (`hostName`, `dataKey`, `sourceHeader`, `tabindex`, `rightButtonAriaLabel`, `leftButtonAriaLabel`, `allRightButtonAriaLabel`, `allLeftButtonAriaLabel`, `upButtonAriaLabel`, `downButtonAriaLabel`, `topButtonAriaLabel`, `bottomButtonAriaLabel`, `sourceAriaLabel`, `targetAriaLabel`, `targetHeader`, `responsive`, `filterBy`, `filterLocale`, `trackBy`, `sourceTrackBy`, `targetTrackBy`, `showSourceFilter`, `showTargetFilter`, `metaKeySelection`, `dragdrop`, `style`, `styleClass`, `sourceStyle`, `targetStyle`, `showSourceControls`, `showTargetControls`, `sourceFilterPlaceholder`, `targetFilterPlaceholder`, `disabled`, `sourceOptionDisabled`, `targetOptionDisabled`, `ariaSourceFilterLabel`, `ariaTargetFilterLabel`, `filterMatchMode`, `stripedRows`, `keepSelection`, `scrollHeight`, `autoOptionFocus`, `buttonProps`, `moveUpButtonProps`, `moveTopButtonProps`, `moveDownButtonProps`, `moveBottomButtonProps`, `moveToTargetProps`, `moveAllToTargetProps`, `moveToSourceProps`, `moveAllToSourceProps`, `breakpoint`) is now a signal input; `styleClass` is kept. `visibleOptionsSource`, `visibleOptionsTarget`, `selectedItemsSource`, `selectedItemsTarget`, `reorderedListElement`, `movedUp`, `movedDown`, `itemTouched`, `styleElement`, `filterValueSource`, `filterValueTarget`, `fromListType`, `media`, `viewChanged` and `mediaChangeListener` are now `signal()`s. `sourceFilterOptions`, `targetFilterOptions` and the `pTemplate` fields (`_itemTemplate`, `_sourceHeaderTemplate`, `_targetHeaderTemplate`, `_sourceFilterTemplate`, `_targetFilterTemplate`, `_emptyMessageSourceTemplate`, `_emptyFilterMessageSourceTemplate`, `_emptyMessageTargetTemplate`, `_emptyFilterMessageTargetTemplate`, `_moveUpIconTemplate`, `_moveTopIconTemplate`, `_moveDownIconTemplate`, `_moveBottomIconTemplate`, `_moveToTargetIconTemplate`, `_moveAllToTargetIconTemplate`, `_moveToSourceIconTemplate`, `_moveAllToSourceIconTemplate`, `_targetFilterIconTemplate`, `_sourceFilterIconTemplate`) are now `computed()`s. Input bindings in templates (`[dragdrop]="true"`, `filterBy="name"`) are unchanged. Reading these members now requires a call, from code, from a template that reads them through a component reference, and inside `pt` callbacks that receive `instance`; the signal inputs can no longer be assigned. The state signals are written with `.set()`; a plain assignment on an untyped receiver would silently replace the signal.

    **Before**

    ```ts
    pt = { sourceControls: ({ instance }) => ({ class: instance.disabled ? 'is-disabled' : '' }) };
    const selected = pickList.selectedItemsSource;
    pickList.selectedItemsSource = [item];
    pickList.disabled = true;
    ```

    **After**

    ```ts
    pt = { sourceControls: ({ instance }) => ({ class: instance.disabled() ? 'is-disabled' : '' }) };
    const selected = pickList.selectedItemsSource();
    pickList.selectedItemsSource.set([item]);
    ```

    ```html
    <p-picklist [(source)]="source" [(target)]="target" [disabled]="true"></p-picklist>
    ```

    Reads on a `PickList` instance (`.disabled` → `.disabled()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe. `mediaChangeListener` holds the function that removes the viewport listener: call it as `pickList.mediaChangeListener()?.()`, or better, call `unbindMediaChangeListener()`.

- **Changed**: the work the `breakpoint` setter did (drop the viewport listener and create a new one for the new width) now happens in an `effect()`, so it runs during the change detection that follows the binding change instead of synchronously inside the setter. As before, it runs only when the value differs from the previous one (starting from the default `'960px'`), and it does not depend on `responsive`.

- **Changed**: `sourceFilterOptions` and `targetFilterOptions` are defined whenever `filterBy` is set, instead of only when `filterBy` was already set during `onInit()`; they are `undefined` again when `filterBy` is cleared, and the same objects are returned until `filterBy` changes.

- **Changed**: the `onAfterContentInit()` and `onAfterViewChecked()` hooks were removed from the class: the `pTemplate` templates are resolved by `computed()`s, so they now follow templates added or removed after content init, and the host pass-through attributes are refreshed from `afterEveryRender()`. That callback does not run during server-side rendering, so the `pt` host attributes are no longer part of the server-rendered HTML and are applied in the browser.

- **Changed**: the inner lists are `Listbox` components, so reads through `listViewSourceChild()` / `listViewTargetChild()` follow the `Listbox` migration notes (for example `listViewSourceChild().optionLabel()`).
