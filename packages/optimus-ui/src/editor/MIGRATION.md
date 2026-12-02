## Breaking change: `Editor`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes).

    **Before**

    ```html
    <p-editor [(ngModel)]="text" styleClass="my-editor"></p-editor> <p-editor [(ngModel)]="text" [styleClass]="myClass"></p-editor>
    ```

    **After**

    ```html
    <p-editor [(ngModel)]="text" class="my-editor"></p-editor> <p-editor [(ngModel)]="text" [class]="myClass"></p-editor>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-editor`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Removed**: `_readonly` property (the backing field of the `readonly` input, which is now a signal input) and `$pcEditor` property (dead — nothing in the library read it; it only exposed a parent `Editor` injected through the private `EDITOR_INSTANCE` token, which was removed with it).

    **Before**

    ```ts
    const isReadonly = editor._readonly;
    ```

    **After**

    ```ts
    const isReadonly = editor.readonly();
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `readonly` is now a signal input and can no longer be assigned from code. Binding it still enables or disables the Quill instance when the value changes.

    **Before**

    ```ts
    editor.readonly = true;
    ```

    **After**

    ```html
    <p-editor [(ngModel)]="text" [readonly]="isReadonly"></p-editor>
    ```

    To toggle it imperatively, call Quill directly: `editor.getQuill().disable()` / `editor.getQuill().enable()`. This depends on the call site, so it is not suited to an automated codemod.

- **Changed**: `style`, `placeholder`, `formats`, `modules`, `bounds`, `scrollingContainer` and `debug` are now signal inputs, `_headerTemplate` is now a `computed()`, and `value`, `quill`, `dynamicQuill` and `delayedCommand` are now `signal()`s. Template bindings are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`. `getQuill()` is unchanged.

    **Before**

    ```ts
    const quill = editor.quill;
    const placeholder = editor.placeholder;
    ```

    **After**

    ```ts
    const quill = editor.quill(); // or editor.getQuill()
    const placeholder = editor.placeholder();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the root pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, and the `pTemplate="header"` template is resolved by a `computed()` instead of `onAfterContentInit()`. Both hooks were removed from the class.
