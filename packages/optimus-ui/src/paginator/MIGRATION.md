## Breaking change: `Paginator`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes). DataView, Table and TreeTable now bind `[class]` on their internal paginator.

    **Before**

    ```html
    <p-paginator [rows]="10" [totalRecords]="120" styleClass="my-paginator"></p-paginator> <p-paginator [rows]="10" [totalRecords]="120" [styleClass]="myClass"></p-paginator>
    ```

    **After**

    ```html
    <p-paginator [rows]="10" [totalRecords]="120" class="my-paginator"></p-paginator> <p-paginator [rows]="10" [totalRecords]="120" [class]="myClass"></p-paginator>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-paginator`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Changed**: `first` and `rows` are now read-only signal inputs and no longer hold the current state. The paginator used to overwrite them when the page or the rows-per-page selection changed; the current state now lives in `_first` and `_rows`, which follow the inputs until the paginator writes them.

    **Before**

    ```ts
    const first = paginator.first;
    const rows = paginator.rows;
    ```

    **After**

    ```ts
    const first = paginator._first();
    const rows = paginator._rows();
    ```

    Template bindings (`[first]="x"`, `[rows]="10"`) and `(onPageChange)` are unchanged. Programmatic reads depend on which value is wanted, so this is not suited to an automated codemod.

- **Removed**: `updatePageLinks()`, `updateRowsPerPageOptions()` and `updatePaginatorState()` methods (superseded — `pageLinks`, `pageItems`, `rowsPerPageItems` and `paginatorState` are now `computed()`s that recompute on their own, so there is nothing left to trigger), and the `_page` property (dead — never read).

    **Before**

    ```ts
    paginator.updatePageLinks();
    const links = paginator.pageLinks;
    ```

    **After**

    ```ts
    const links = paginator.pageLinks();
    ```

    Delete the calls; reads of the four members now need a call. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `pageLinkSize`, `alwaysShow`, `dropdownAppendTo`, `templateLeft`, `templateRight`, `dropdownScrollHeight`, `currentPageReportTemplate`, `showCurrentPageReport`, `showFirstLastIcon`, `totalRecords`, `rowsPerPageOptions`, `showJumpToPageDropdown`, `showJumpToPageInput`, `jumpToPageItemTemplate`, `showPageLinks`, `locale` and `dropdownItemTemplate` are now signal inputs, and `currentPageReport` and the `_dropdownIconTemplate`, `_firstPageLinkIconTemplate`, `_previousPageLinkIconTemplate`, `_lastPageLinkIconTemplate` and `_nextPageLinkIconTemplate` template fields are now `computed()`s. Template bindings are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned. `changePage()`, `getPage()`, `getPageCount()` and the other methods are unchanged.

    **Before**

    ```ts
    const report = paginator.currentPageReport;
    const total = paginator.totalRecords;
    ```

    **After**

    ```ts
    const report = paginator.currentPageReport();
    const total = paginator.totalRecords();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the `onChanges()` logic is gone: the derived state is computed, and the one side effect it had (moving back a page when `totalRecords` drops below `first`) now runs in an `effect()` that tracks `totalRecords`. The root pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, and the `pTemplate` templates are resolved by `computed()`s instead of `onAfterContentInit()`. The three hooks were removed from the class.
