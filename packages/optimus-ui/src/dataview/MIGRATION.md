## Breaking change: `DataView`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes). `paginatorStyleClass` and `gridStyleClass` are unchanged.

    **Before**

    ```html
    <p-dataview [value]="products" styleClass="my-dataview"></p-dataview> <p-dataview [value]="products" [styleClass]="myClass"></p-dataview>
    ```

    **After**

    ```html
    <p-dataview [value]="products" class="my-dataview"></p-dataview> <p-dataview [value]="products" [class]="myClass"></p-dataview>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-dataview`, `p-dataView` and `p-data-view`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Changed**: `first`, `rows` and `totalRecords` are now read-only signal inputs and no longer hold the current paging state. The component used to overwrite these properties when paging, sorting or filtering; the current state now lives in `_first`, `_rows` and `_totalRecords`, which follow the inputs until the component writes them.

    **Before**

    ```ts
    const first = dataView.first;
    const total = dataView.totalRecords;
    dataView.first = 0;
    ```

    **After**

    ```ts
    const first = dataView._first();
    const total = dataView._totalRecords();
    dataView._first.set(0);
    ```

    Template bindings (`[first]="x"`, `[rows]="10"`, `[totalRecords]="n"`) are unchanged. Programmatic reads depend on which value is wanted, so this is not suited to an automated codemod.

- **Removed**: `updateTotalRecords()` method and the `_value`, `_layout` and `initialized` properties (superseded or dead — `updateTotalRecords()` and `_value` only copied the `value` input to recompute the total, which now happens when `value` changes; `initialized` only guarded the first sort in lazy mode, which the sort effect now handles itself; `_layout` was never read), the empty `onAfterViewInit()` hook, and the `$pcDataView` property (dead — nothing in the library read it; it only exposed a parent `DataView` injected through the private `DATAVIEW_INSTANCE` token, which was removed with it).

    **Before**

    ```ts
    dataView.updateTotalRecords();
    ```

    **After**

    ```ts
    // Nothing to call when `value` is replaced: the total follows the `value` and `totalRecords` inputs.
    // After mutating the bound array in place, replace it so the total is refreshed:
    this.products = [...this.products];
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: every other input (`paginator`, `pageLinks`, `rowsPerPageOptions`, `paginatorPosition`, `paginatorStyleClass`, `alwaysShowPaginator`, `paginatorDropdownAppendTo`, `paginatorDropdownScrollHeight`, `currentPageReportTemplate`, `showCurrentPageReport`, `showJumpToPageDropdown`, `showFirstLastIcon`, `showPageLinks`, `lazy`, `lazyLoadOnInit`, `emptyMessage`, `gridStyleClass`, `trackBy`, `filterBy`, `filterLocale`, `loading`, `loadingIcon`, `sortField`, `sortOrder`, `value` and `layout`) is now a signal input, and `filteredValue` and `filterValue` are now `signal()`s. Template bindings are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned. `filter()`, `sort()` and `paginate()` are unchanged.

    **Before**

    ```ts
    const visible = dataView.filteredValue || dataView.value;
    const layout = dataView.layout;
    ```

    **After**

    ```ts
    const visible = dataView.filteredValue() || dataView.value();
    const layout = dataView.layout();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the logic of `onChanges()` now runs in `effect()`s — `onChangeLayout` on a `layout` change, the total and filter refresh on a `value` change, and `sort()` on a `sortField`/`sortOrder` change — so it runs during the component's change detection instead of synchronously while the parent sets the inputs. The root pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`. Both hooks were removed from the class.

    Two first-run details differ, because a signal input cannot tell an unbound input from one bound to `undefined`:

    - The total is derived from `value` on the first run even when `value` is not bound, so a non-lazy `<p-dataview [totalRecords]="50">` without a `[value]` binding starts with a total of `0` instead of `50`.
    - The initial `sort()` runs when `sortField` or `sortOrder` has a value. Binding `sortField` to a variable that is still `undefined` no longer triggers it (and no longer emits `onSort` or resets `first`) until the variable gets a value.
