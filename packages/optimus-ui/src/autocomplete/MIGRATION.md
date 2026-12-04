## Breaking change: `AutoComplete`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes). `inputStyleClass` and `panelStyleClass` are unaffected.

    **Before**

    ```html
    <p-autocomplete [(ngModel)]="value" [suggestions]="items" styleClass="w-full"></p-autocomplete> <p-autocomplete [(ngModel)]="value" [suggestions]="items" [styleClass]="myClass"></p-autocomplete>
    ```

    **After**

    ```html
    <p-autocomplete [(ngModel)]="value" [suggestions]="items" class="w-full"></p-autocomplete> <p-autocomplete [(ngModel)]="value" [suggestions]="items" [class]="myClass"></p-autocomplete>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-autocomplete`, `p-autoComplete` and `p-auto-complete`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Removed**: `showTransitionOptions` and `hideTransitionOptions` inputs (`@deprecated` since v21.0.0 and dead — nothing read them; the overlay animation is driven by `motionOptions`).

    **Before**

    ```html
    <p-autocomplete [suggestions]="items" showTransitionOptions="150ms" [hideTransitionOptions]="hideOptions"></p-autocomplete>
    ```

    **After**

    ```html
    <p-autocomplete [suggestions]="items"></p-autocomplete>
    ```

    Removing the bindings is automated by the `remove-dead-inputs` migration (`ng update`), which now covers `p-autocomplete`, `p-autoComplete` and `p-auto-complete`. Programmatic reads or writes of these properties are reported for manual review instead of being rewritten.

- **Changed**: `id` is now a signal input and no longer holds the generated id. When no `id` is bound, the id used for the list and its options is generated as before; read the effective value from `$id()`.

    **Before**

    ```ts
    const listId = autoComplete.id + '_list';
    ```

    **After**

    ```ts
    const listId = autoComplete.$id() + '_list';
    ```

    This depends on how the member is used, so it is not suited to an automated codemod.

- **Changed**: `suggestions` is now a signal input and can no longer be assigned from code; bind it in the template. The reaction that followed every new value (opening or closing the overlay for a pending search and clearing the loading state) now runs in an `effect()`, before the component's view is checked instead of at the moment the binding is written. The `_suggestions` backing signal was removed; read `suggestions()`.

    **Before**

    ```ts
    autoComplete.suggestions = results;
    const current = autoComplete._suggestions();
    ```

    **After**

    ```html
    <p-autocomplete [suggestions]="results" (completeMethod)="search($event)"></p-autocomplete>
    ```

    ```ts
    const current = autoComplete.suggestions();
    ```

    This depends on the call site, so it is not suited to an automated codemod.

- **Changed**: every other input is now a signal input, and the `pTemplate` template fields (`_itemTemplate`, `_groupTemplate`, `_selectedItemTemplate`, `_headerTemplate`, `_emptyTemplate`, `_footerTemplate`, `_loaderTemplate` and the icon templates) are now `computed()`s. `overlayVisible`, `focused`, `loading`, `dirty`, `value`, `suggestionsUpdated`, `searchTimeout`, `scrollHandler` and `itemsWrapper` are now `signal()`s. Input bindings in templates are unchanged, but reading these members now requires a call, both from code and from a template that reads them through a reference to the component (`ac.overlayVisible()` instead of `ac.overlayVisible`), including inside `pt` callbacks that receive `instance`; the inputs can no longer be assigned. `show()`, `hide()`, `clear()`, `search()`, `updateModel()` and the getters are unchanged.

    **Before**

    ```ts
    if (autoComplete.overlayVisible) {
        autoComplete.hide();
    }
    const multiple = autoComplete.multiple;
    ```

    **After**

    ```ts
    if (autoComplete.overlayVisible()) {
        autoComplete.hide();
    }
    const multiple = autoComplete.multiple();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Removed**: the `highlightOption`, `highlightOptionChanged`, `listId` and `timeout` properties (dead — never assigned and never read), the `$pcAutoComplete` property (dead — nothing in the library read it; the private `AUTOCOMPLETE_INSTANCE` token was removed with it), and the `onAfterContentInit()` and `onAfterViewChecked()` hooks. The `pTemplate` templates are resolved by `computed()`s; the host pass-through attributes and the overlay re-alignment after new suggestions run from `afterEveryRender()`.
