## Breaking change: `Select`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes). `panelStyleClass` is unaffected.

    **Before**

    ```html
    <p-select [(ngModel)]="city" [options]="cities" styleClass="w-full md:w-56"></p-select> <p-select [(ngModel)]="city" [options]="cities" [styleClass]="myClass"></p-select>
    ```

    **After**

    ```html
    <p-select [(ngModel)]="city" [options]="cities" class="w-full md:w-56"></p-select> <p-select [(ngModel)]="city" [options]="cities" [class]="myClass"></p-select>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-select`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Changed**: `id` is now a signal input and no longer holds the generated id. When no `id` is bound, the id used for the host, the list and its options is generated as before; read the effective value from `$id()`.

    **Before**

    ```ts
    const selectId = select.id;
    ```

    **After**

    ```ts
    const selectId = select.$id();
    ```

    This depends on how the member is used, so it is not suited to an automated codemod.

- **Changed**: `options`, `filterValue` and `placeholder` are now signal inputs that return only what was bound. The values the component works with are the `_options`, `_filterValue` and `_placeholder` signals: `_options()` keeps the current array when a deeply equal one is bound, `_filterValue()` also holds what the user typed into the filter field (the input still reaches it one macrotask later), and `_placeholder()` can be replaced by the text of a floating label.

    **Before**

    ```ts
    const all = select.options;
    const typed = select.filterValue;
    const hint = select.placeholder();
    ```

    **After**

    ```ts
    const all = select._options();
    const typed = select._filterValue();
    const hint = select._placeholder();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: every other input is now a signal input, and the `pTemplate` template fields (`_itemTemplate`, `_selectedItemTemplate`, `_headerTemplate`, `_filterTemplate`, `_footerTemplate`, `_emptyTemplate`, `_emptyFilterTemplate`, `_groupTemplate`, `_loaderTemplate` and the icon templates) are now `computed()`s. `overlayVisible`, `focused`, `value`, `selectedOption`, `searchValue`, `searchTimeout`, `filterOptions`, `itemsWrapper`, `optionsChanged`, `selectedOptionUpdated` and `preventModelTouched` are now `signal()`s. Input bindings in templates are unchanged, but reading these members now requires a call, both from code and from a template that reads them through a reference to the component (`select.overlayVisible()` instead of `select.overlayVisible`), including inside `pt` callbacks that receive `instance`; the inputs can no longer be assigned. `show()`, `hide()`, `clear()`, `updateModel()`, `resetFilter()` and the getters (`focusedOptionId`, `isVisibleClearIcon`, the message labels, …) are unchanged.

    **Before**

    ```ts
    if (select.overlayVisible) {
        select.hide();
    }
    const current = select.selectedOption;
    ```

    **After**

    ```ts
    if (select.overlayVisible()) {
        select.hide();
    }
    const current = select.selectedOption();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Removed**: the `hover`, `panel`, `dimensionsUpdated`, `hoveredItem`, `searchIndex`, `previousSearchChar`, `currentSearchChar`, `labelId` and `listId` properties (dead — never assigned and never read), the `$pcSelectItem` property of `SelectItem` (dead — nothing read it; its private token was removed with it), and the `onAfterContentInit()` and `onAfterViewChecked()` hooks. The `pTemplate` templates are resolved by `computed()`s; the host pass-through attributes, the overlay re-alignment and the scroll to the selected option run from `afterEveryRender()`.

## Breaking change: `SelectItem`

- **Changed**: every input (`id`, `option`, `selected`, `focused`, `label`, `disabled`, `visible`, `itemSize`, `ariaPosInset`, `ariaSetSize`, `template`, `checkmark`, `index` and `scrollerOptions`) is now a signal input.
