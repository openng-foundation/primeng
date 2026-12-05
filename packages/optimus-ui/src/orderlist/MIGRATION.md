## Breaking change: `OrderList`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes).

    **Before**

    ```html
    <p-orderlist [value]="products" styleClass="w-full"></p-orderlist> <p-orderlist [value]="products" [styleClass]="myClass"></p-orderlist>
    ```

    **After**

    ```html
    <p-orderlist [value]="products" class="w-full"></p-orderlist> <p-orderlist [value]="products" [class]="myClass"></p-orderlist>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-orderlist`, `p-orderList` and `p-order-list`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Removed**: `$pcOrderList` property (dead — nothing in the library read it; it only exposed a parent `OrderList` injected through the private `ORDERLIST_INSTANCE` token, which was removed with it).

    **Before**

    ```ts
    const parent = orderList.$pcOrderList;
    ```

    **After**

    Delete the usage; there is no direct replacement. The closest member is `$parentInstance`, inherited from `BaseComponent`, which is the nearest enclosing Optimus UI component of any kind. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `itemTouched` property (dead — declared but never assigned or read) and `_value` (superseded — it was the backing field of the `value` input).

    **Before**

    ```ts
    const items = orderList._value;
    ```

    **After**

    ```ts
    const items = orderList.value();
    ```

- **Changed**: every input (`header`, `tabindex`, `ariaLabel`, `ariaLabelledBy`, `listStyle`, `responsive`, `filterBy`, `filterPlaceholder`, `filterLocale`, `metaKeySelection`, `dragdrop`, `controlsPosition`, `ariaFilterLabel`, `filterMatchMode`, `breakpoint`, `stripedRows`, `disabled`, `trackBy`, `scrollHeight`, `autoOptionFocus`, `dataKey`, `buttonProps`, `moveUpButtonProps`, `moveTopButtonProps`, `moveDownButtonProps`, `moveBottomButtonProps`, `selection`, `value`) is now a signal input. `movedUp`, `movedDown`, `styleElement`, `filterValue` and `visibleOptions` are now `signal()`s. `_itemTemplate`, `_emptyMessageTemplate`, `_emptyFilterMessageTemplate`, `_filterTemplate`, `_headerTemplate`, `_moveUpIconTemplate`, `_moveTopIconTemplate`, `_moveDownIconTemplate`, `_moveBottomIconTemplate`, `_filterIconTemplate` and `filterOptions` are now `computed()`s. Input bindings in templates (`[dragdrop]="true"`, `filterBy="name"`) are unchanged. Reading these members now requires a call, from code, from a template that reads them through a component reference, and inside `pt` callbacks that receive `instance`; the signal inputs can no longer be assigned. The state signals are written with `.set()`; a plain assignment on an untyped receiver would silently replace the signal.

    **Before**

    ```ts
    pt = { root: ({ instance }) => ({ class: instance.dragdrop ? 'is-draggable' : '' }) };
    const items = orderList.value;
    const same = orderList.trackBy(0, item);
    orderList.filterValue = 'abc';
    orderList.value = products;
    ```

    **After**

    ```ts
    pt = { root: ({ instance }) => ({ class: instance.dragdrop() ? 'is-draggable' : '' }) };
    const items = orderList.value();
    const same = orderList.trackBy()(0, item);
    orderList.filterValue.set('abc');
    ```

    ```html
    <p-orderlist [value]="products"></p-orderlist>
    ```

    Reads on an `OrderList` instance (`.dragdrop` → `.dragdrop()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe. `trackBy` holds a function, so calling it takes two pairs of parentheses. The array bound to `value` is still reordered in place by the move buttons and by drag and drop.

- **Changed**: `selection` no longer returns the selection made in the list. It is a plain input now and keeps the value the parent bound; the working copy is `d_selection`, now a `linkedSignal()` that follows the input and takes the input's value again whenever the parent binds a new one. While `selection` is `undefined`, `d_selection()` is `[]` (it used to become `undefined` when `[selection]` was bound to `undefined`).

    **Before**

    ```ts
    const selected = orderList.selection;
    orderList.selection = [item];
    ```

    **After**

    ```ts
    const selected = orderList.d_selection();
    orderList.d_selection.set([item]);
    ```

    Which of the two a read means depends on the call site, so this needs manual judgment and is not suited to an automated codemod.

- **Changed**: the work the `value` setter did (filter the new value again while a filter text is active, otherwise copy it into `visibleOptions` while `dragdrop` is on) now happens in an `effect()`, so it runs during the change detection that follows the binding change instead of synchronously inside the setter. The effect does nothing while `value` has never been set, which matches a component whose `value` was not bound. Code that replaced `value` and read `visibleOptions` on the next line must wait for change detection.

- **Changed**: `filterOptions` is defined whenever `filterBy` is set, instead of only when `filterBy` was already set during `onInit()`; it is `undefined` again when `filterBy` is cleared, and the same object is returned until `filterBy` changes.

- **Changed**: the `onAfterContentInit()` and `onAfterViewChecked()` hooks were removed from the class: the `pTemplate` templates are resolved by `computed()`s, so they now follow templates added or removed after content init, and the host and root pass-through attributes are refreshed from `afterEveryRender()`. That callback does not run during server-side rendering, so the `pt` host/root attributes are no longer part of the server-rendered HTML and are applied in the browser.
