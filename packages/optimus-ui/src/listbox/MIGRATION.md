## Breaking change: `Listbox`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes).

    **Before**

    ```html
    <p-listbox [options]="cities" [(ngModel)]="city" styleClass="w-full"></p-listbox> <p-listbox [options]="cities" [(ngModel)]="city" [styleClass]="myClass"></p-listbox>
    ```

    **After**

    ```html
    <p-listbox [options]="cities" [(ngModel)]="city" class="w-full"></p-listbox> <p-listbox [options]="cities" [(ngModel)]="city" [class]="myClass"></p-listbox>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-listbox`, `p-listBox` and `p-list-box`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Removed**: `$pcListbox` property (dead — nothing in the library read it; it only exposed a parent `Listbox` injected through the private `LISTBOX_INSTANCE` token, which was removed with it).

    **Before**

    ```ts
    const parent = listbox.$pcListbox;
    ```

    **After**

    Delete the usage; there is no direct replacement. The closest member is `$parentInstance`, inherited from `BaseComponent`, which is the nearest enclosing Optimus UI component of any kind. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `_filteredOptions`, `filtered`, `focus` and `headerCheckboxFocus` properties (dead — declared but never assigned or read), `_selectAll` (superseded — it was the backing field of the `selectAll` input) and `translationSubscription` (superseded — the subscription is tied to the component's lifetime with `takeUntilDestroyed()`).

    **Before**

    ```ts
    const all = listbox._selectAll;
    const hasFocus = listbox.focus;
    ```

    **After**

    ```ts
    const all = listbox.selectAll();
    const hasFocus = listbox.focused();
    ```

    Read `selectAll()` instead of `_selectAll`, `focused()` for the focus state of the list and `visibleOptions()` for the filtered options; delete the other usages.

- **Changed**: every input (`hostName`, `id`, `searchMessage`, `emptySelectionMessage`, `selectionMessage`, `autoOptionFocus`, `ariaLabel`, `selectOnFocus`, `searchLocale`, `focusOnHover`, `filterMessage`, `filterFields`, `lazy`, `virtualScroll`, `virtualScrollItemSize`, `virtualScrollOptions`, `scrollHeight`, `tabindex`, `multiple`, `listStyle`, `listStyleClass`, `readonly`, `checkbox`, `filter`, `filterBy`, `filterMatchMode`, `filterLocale`, `metaKeySelection`, `dataKey`, `showToggleAll`, `optionLabel`, `optionValue`, `optionGroupChildren`, `optionGroupLabel`, `optionDisabled`, `ariaFilterLabel`, `filterPlaceHolder`, `emptyFilterMessage`, `emptyMessage`, `group`, `striped`, `highlightOnSelect`, `checkmark`, `dragdrop`, `dropListData`, `options`, `filterValue`, `selectAll`) is now a signal input. `value`, `optionTouched`, `focused`, `scrollerTabIndex`, `searchValue` and `searchTimeout` are now `signal()`s. `_itemTemplate`, `_groupTemplate`, `_headerTemplate`, `_filterTemplate`, `_footerTemplate`, `_emptyFilterTemplate`, `_emptyTemplate`, `_filterIconTemplate`, `_checkIconTemplate`, `_checkmarkTemplate`, `_loaderTemplate` and `filterOptions` are now `computed()`s. Input bindings in templates (`[filter]="true"`, `optionLabel="name"`) are unchanged. Reading these members now requires a call, from code, from a template that reads them through a component reference (`#lb` … `lb.multiple()`), and inside `pt` callbacks that receive `instance`; the signal inputs can no longer be assigned. The state signals are written with `.set()`; a plain assignment on an untyped receiver would silently replace the signal.

    **Before**

    ```ts
    pt = { root: ({ instance }) => ({ class: instance.multiple ? 'is-multiple' : '' }) };
    const current = listbox.value;
    listbox.multiple = true;
    ```

    **After**

    ```ts
    pt = { root: ({ instance }) => ({ class: instance.multiple() ? 'is-multiple' : '' }) };
    const current = listbox.value();
    ```

    ```html
    <p-listbox [options]="cities" [(ngModel)]="city" [multiple]="true"></p-listbox>
    ```

    Reads on a `Listbox` instance (`.multiple` → `.multiple()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: `options` and `filterValue` no longer return what the listbox itself wrote. They are plain inputs now and keep the value the parent bound; the working copies are the existing `_options` and `_filterValue` signals, which are now `linkedSignal()`s that follow the inputs and take the input's value again whenever the parent binds a new one.

    | Old read              | Meaning                                                         | Read instead                     |
    | --------------------- | --------------------------------------------------------------- | -------------------------------- |
    | `listbox.options`     | options as displayed, including a reorder made by drag and drop | `listbox._options()`             |
    | `listbox.filterValue` | text currently typed in the filter (`''` when empty)            | `listbox._filterValue() \|\| ''` |

    **Before**

    ```ts
    const typed = listbox.filterValue;
    const shown = listbox.options;
    ```

    **After**

    ```ts
    const typed = listbox._filterValue() || '';
    const shown = listbox._options();
    ```

    `_filterValue()` is `undefined` instead of `null` until a filter value is bound or typed; after `resetFilter()` it is `null` as before. Which of the two a read means depends on the call site, so this needs manual judgment and is not suited to an automated codemod.

- **Changed**: `id` is no longer overwritten with a generated value in `onInit()`. `id()` returns what was bound (possibly `undefined`); the effective id, used for the host `id` attribute and for the ids of the list and its options, is the new `$id()` `computed()`, which also follows later changes of the `id` input.

    **Before**

    ```ts
    const listId = listbox.id + '_list';
    ```

    **After**

    ```ts
    const listId = listbox.$id() + '_list';
    ```

- **Changed**: `filterOptions` is defined whenever `filterBy` is set, instead of only when `filterBy` was already set during `onInit()`; it is `undefined` again when `filterBy` is cleared, and the same object is returned until `filterBy` changes.

- **Changed**: the `onAfterContentInit()`, `onAfterViewChecked()` and `onDestroy()` hooks were removed from the class: the `pTemplate` templates are resolved by `computed()`s, so they now follow templates added or removed after content init, and the host and root pass-through attributes are refreshed from `afterEveryRender()`. That callback does not run during server-side rendering, so the `pt` host/root attributes are no longer part of the server-rendered HTML and are applied in the browser.

- **Changed**: the host `focusout` handler moved from a `@HostListener` decorator to the component's `host` metadata. It is bound to the same event with the same argument, so nothing changes for templates; only tooling that reads the decorator from the class is affected.
