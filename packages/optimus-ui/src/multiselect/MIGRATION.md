## Breaking change: `MultiSelect`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes). `panelStyleClass` and `tooltipStyleClass` are unaffected.

    **Before**

    ```html
    <p-multiselect [(ngModel)]="value" [options]="cities" styleClass="w-full md:w-80"></p-multiselect> <p-multiselect [(ngModel)]="value" [options]="cities" [styleClass]="myClass"></p-multiselect>
    ```

    **After**

    ```html
    <p-multiselect [(ngModel)]="value" [options]="cities" class="w-full md:w-80"></p-multiselect> <p-multiselect [(ngModel)]="value" [options]="cities" [class]="myClass"></p-multiselect>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-multiselect`, `p-multiSelect` and `p-multi-select`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Changed**: `id` is now a signal input and no longer holds the generated id. When no `id` is bound, the id used for the host, the list and its options is generated as before; read the effective value from `$id()`.

    **Before**

    ```ts
    const selectId = multiSelect.id;
    ```

    **After**

    ```ts
    const selectId = multiSelect.$id();
    ```

    This depends on how the member is used, so it is not suited to an automated codemod.

- **Changed**: `options`, `filterValue` and `overlayVisible` are now signal inputs that return only what was bound. The values the component works with are the `_options`, `_filterValue` and `_overlayVisible` signals: `_options()` is never `undefined` and keeps the current array when a deeply equal one is bound, `_filterValue()` also holds what the user typed into the filter field, and `_overlayVisible()` follows the overlay as it opens and closes.

    **Before**

    ```ts
    const all = multiSelect.options; // [] when nothing was bound
    const typed = multiSelect.filterValue;
    if (multiSelect.overlayVisible) {
        multiSelect.hide();
    }
    ```

    **After**

    ```ts
    const all = multiSelect._options();
    const typed = multiSelect._filterValue();
    if (multiSelect._overlayVisible()) {
        multiSelect.hide();
    }
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: every other input is now a signal input, and the `pTemplate` template fields (`_itemTemplate`, `_groupTemplate`, `_headerTemplate`, `_filterTemplate`, `_footerTemplate`, `_emptyTemplate`, `_emptyFilterTemplate`, `_selectedItemsTemplate`, `_loaderTemplate` and the icon templates) are now `computed()`s. `value`, `focused`, `focus`, `filtered`, `selectedOptions`, `searchValue`, `searchTimeout`, `filterOptions`, `headerCheckboxFocus`, `preventModelTouched`, `clickInProgress`, `itemsWrapper`, `virtualScrollResizeObserver`, `_filteredOptions` and `_disableTooltip` are now `signal()`s. Input bindings in templates are unchanged, but reading these members now requires a call, both from code and from a template that reads them through a reference to the component (`ms.loading()` instead of `ms.loading`), including inside `pt` callbacks that receive `instance`; the inputs can no longer be assigned. `placeholder()` was already read with a call. `show()`, `hide()`, `clear()`, `updateModel()`, `resetFilter()` and the getters (`focusedOptionId`, `isVisibleClearIcon`, the message labels, …) are unchanged.

    **Before**

    ```ts
    if (multiSelect.loading || multiSelect.readonly) {
        return;
    }
    const limit = multiSelect.selectionLimit;
    ```

    **After**

    ```ts
    if (multiSelect.loading() || multiSelect.readonly()) {
        return;
    }
    const limit = multiSelect.selectionLimit();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the label and the chips now follow `displaySelectedLabel`, `maxSelectedLabels`, `selectedItemsLabel`, `optionLabel` and the other inputs they are built from. They are `computed()`s that used to read plain fields, so a change of one of these inputs after the first render was only picked up when the model changed too.

- **Removed**: the `_displaySelectedLabel`, `_maxSelectedLabels`, `_selectAll` and `_placeholder` backing fields (read the inputs: `displaySelectedLabel()`, `maxSelectedLabels()`, `selectAll()`, `placeholder()`), the `$pcMultiSelect` property of `MultiSelect` and the `$pcMultiSelectItem` property of `MultiSelectItem` (dead — nothing in the library read them; the private tokens were removed with them), and the `onAfterContentInit()` and `onAfterViewChecked()` hooks. The `pTemplate` templates are resolved by `computed()`s; the host pass-through attributes and the overlay re-alignment after filtering run from `afterEveryRender()`.

## Breaking change: `MultiSelectItem`

- **Changed**: every input (`option`, `selected`, `label`, `disabled`, `itemSize`, `focused`, `ariaPosInset`, `ariaSetSize`, `variant`, `template`, `checkIconTemplate`, `itemCheckboxIconTemplate` and `highlightOnSelect`) is now a signal input.
