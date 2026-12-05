## Breaking change: `TreeTable`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes).

  **Before**
  ```html
  <p-treetable [value]="files" styleClass="mt-4"></p-treetable>
  <p-treetable [value]="files" [styleClass]="myClass"></p-treetable>
  ```

  **After**
  ```html
  <p-treetable [value]="files" class="mt-4"></p-treetable>
  <p-treetable [value]="files" [class]="myClass"></p-treetable>
  ```

  This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-treeTable`, `p-treetable` and `p-tree-table`. `tableStyleClass` and `paginatorStyleClass` are different inputs and are not touched. A static `class` next to a static `styleClass` is merged into one `class` attribute. A tag that mixes a binding with the other attribute — `[styleClass]` next to `class` or `[class]`, or `styleClass` next to `[class]` — is reported for manual review instead of being rewritten, because two class expressions cannot be merged safely. Remove the old input by hand and keep both values; a static `class` and a `[class]` binding can sit on the same tag:

  **Before**
  ```html
  <p-treetable [value]="files" class="base" [styleClass]="extra"></p-treetable>
  <p-treetable [value]="files" [class]="extra" styleClass="base"></p-treetable>
  ```

  **After**
  ```html
  <p-treetable [value]="files" class="base" [class]="extra"></p-treetable>
  <p-treetable [value]="files" class="base" [class]="extra"></p-treetable>
  ```

  When both were bindings (`[class]="a" [styleClass]="b"`), combine them in one expression, for example `[class]="[a, b]"`.

- **Changed**: every input of `TreeTable` and of its companion directives and components (`TTSortableColumn`, `TTSortIcon`, `TTResizableColumn`, `TTReorderableColumn`, `TTSelectableRow`, `TTSelectableRowDblClick`, `TTContextMenuRow`, `TTCheckbox`, `TTEditableColumn`, `TTRow`, `TreeTableToggler`, and the internal `TTBody` and `TTScrollableView`) is now a signal input. Input bindings in templates do not change. Code that reads a member through a component reference has to call it, and an input can no longer be assigned.

  **Before**
  ```ts
  const mode = this.treeTable.selectionMode;
  this.treeTable.loading = true;
  ```
  ```html
  <p-treetable #tt [value]="files"></p-treetable>
  <span>{{ tt.totalRecords }}</span>
  ```

  **After**
  ```ts
  const mode = this.treeTable.selectionMode();
  this.loading = true; // the field bound with [loading]="loading"
  ```
  ```html
  <p-treetable #tt [value]="files" [loading]="loading"></p-treetable>
  <span>{{ tt._totalRecords() }}</span>
  ```

  Reads are a mechanical `x` → `x()` change once the receiver is known to be one of these classes, which makes them a candidate for a `ts-morph` codemod; assignments need a binding and have to be moved by hand.

- **Changed**: the inputs that the component also writes itself now expose two members: the input (the value that is bound) and a linked signal with the current value. The linked signal follows the input and keeps what the component wrote (a header click, a page change, `reset()`, a row click) until the input changes again, exactly as the old setter-backed properties did.

  | Input | Current value |
  |---|---|
  | `sortField()` | `_sortField()` |
  | `sortOrder()` | `_sortOrder()` |
  | `multiSortMeta()` | `_multiSortMeta()` |
  | `selection()` | `_selection()` |
  | `first()` | `_first()` |
  | `rows()` | `_rows()` |
  | `totalRecords()` | `_totalRecords()` |
  | `filters()` | `_filters()` |
  | `contextMenuSelection()` | `_contextMenuSelection()` |

  **Before**
  ```ts
  const field = this.treeTable.sortField; // 'size' after the user clicked the Size header
  this.treeTable.first = 0;
  ```

  **After**
  ```ts
  const field = this.treeTable._sortField();
  this.treeTable._first.set(0);
  ```

  `_sortField`, `_sortOrder`, `_multiSortMeta`, `_selection` and `_totalRecords` already existed as plain fields; they are signals now. Which member to read depends on whether the bound or the current value is wanted, so this is not suited to an automated codemod.

- **Removed**: `_value`, `_virtualRowHeight` and `_selectionKeys` (superseded — they only stored the value of an input that the component never writes; read the input instead: `value()`, `virtualRowHeight()`, `selectionKeys()`), and `TTScrollableView._scrollHeight` (read `scrollHeight()`).

- **Removed**: `initialized` (superseded — it only told the first `ngOnChanges` call apart from later ones; the effects that replace `ngOnChanges` keep that distinction themselves).

- **Changed**: the `pTemplate` fields (`captionTemplate`, `headerTemplate`, `bodyTemplate`, `footerTemplate`, `summaryTemplate`, `colGroupTemplate`, `emptyMessageTemplate`, `paginatorLeftTemplate`, `paginatorRightTemplate`, `paginatorDropdownItemTemplate`, `frozenHeaderTemplate`, `frozenBodyTemplate`, `frozenFooterTemplate`, `frozenColGroupTemplate`, `loadingIconTemplate`, `reorderIndicatorUpIconTemplate`, `reorderIndicatorDownIconTemplate`, `sortIconTemplate`, `checkboxIconTemplate`, `headerCheckboxIconTemplate`, `togglerIconTemplate`, the four `paginator…PageLinkIconTemplate` fields and `loaderTemplate`, plus `inputTemplate` and `outputTemplate` of `TreeTableCellEditor`) are `computed()` signals and cannot be assigned. `onAfterContentInit()` was removed from both classes. A `pTemplate` that appears after the first render (inside an `@if`) is now picked up; it used to be ignored.

  **Before**
  ```ts
  const header = this.treeTable.headerTemplate;
  ```

  **After**
  ```ts
  const header = this.treeTable.headerTemplate();
  ```

- **Changed**: the properties that hold the component's state are signals: on `TreeTable` `serializedValue`, `filteredNodes`, `filterTimeout`, `selectedKeys`, `editingCell`, `editingCellData`, `editingCellField`, `editingCellClick`, `documentEditListener`, `toggleRowIndex`, `rowTouched`, `preventSelectionSetterPropagation`, `lastResizerHelperX`, `reorderIconWidth`, `reorderIconHeight`, `draggedColumn` and `dropPosition`; `sorted` on `TTSortableColumn`; `sortOrder` on `TTSortIcon`; `selected` on `TTSelectableRow`, `TTSelectableRowDblClick` and `TTContextMenuRow`; `checked`, `partialChecked` and `focused` on `TTCheckbox`; `checked` on `TTHeaderCheckbox`; and the listener handles of `TTScrollableView`, `TTResizableColumn` and `TTReorderableColumn`. `TTBody.dataP` and `TTSortableColumn.ariaSorted` are `computed()` signals.

  **Before**
  ```ts
  const rows = this.treeTable.serializedValue;
  this.treeTable.editingCell = null;
  ```

  **After**
  ```ts
  const rows = this.treeTable.serializedValue();
  this.treeTable.editingCell.set(null);
  ```

- **Removed**: `onChanges()` of `TreeTable`; the `subscription` fields and the `onDestroy()` methods that only unsubscribed them on `TTBody`, `TTSortableColumn`, `TTSortIcon`, `TTSelectableRow`, `TTSelectableRowDblClick`, `TTContextMenuRow`, `TTCheckbox` and `TTHeaderCheckbox` (`selectionChangeSubscription`, `valueChangeSubscription`); `TTScrollableView.totalRecordsSubscription` (dead — never assigned); and `onAfterViewChecked()` of `TreeTable`, `TTSortableColumn`, `TreeTableCellEditor`, `TTRow` and `TreeTableToggler` (superseded — the subscriptions end with the component through `takeUntilDestroyed()`, and the pass-through attributes are set from `afterEveryRender()`). Nothing has to be called instead.

- **Unchanged**: `TreeTableService` keeps its RxJS subjects and its public API. They are event notifications with several subscribers and no current value, not state.

### Behaviour notes

The side effects of the old input setters and of `ngOnChanges` now run in effects, after `ngOnInit` and once per change detection pass. A signal input cannot tell "not bound" from "bound to the default value", so four cases differ at creation:

- `[sortOrder]` bound to its default `1` no longer triggers a sort of its own at creation. The data is still sorted through `value` and `sortField`; `onSort` is emitted once less.
- `[selectionKeys]` bound to `undefined` no longer emits `selectionKeysChange(undefined)` at creation. It emits as before from the first defined value on.
- `[virtualRowHeight]` bound to its default `28` no longer logs the deprecation notice.
- A `TreeTable` without a `value` binding now runs the same first pass as one bound to an empty array (an empty `serializedValue` instead of `undefined`).

`TreeTableService.totalRecordsSource$` now emits when change detection reaches the `TreeTable`, not inside the assignment, and it emits once per changed value. The initial `0` is emitted too.

A programmatic call that changes the state (`onPageChange()`, `sort()`, `filter()`) now refreshes the view of an `OnPush` host on its own, because the state it writes is read as signals.
