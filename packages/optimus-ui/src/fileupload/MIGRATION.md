## Breaking change: `FileUpload`

- **Changed**: `files` is now a read-only signal input and no longer holds the selected files. Its getter used to return the internal list; the selected files now live in `_files`. Binding `[files]` still validates the given files and replaces the selection.

    **Before**

    ```ts
    const selected = fileUpload.files;
    fileUpload.files = [];
    ```

    **After**

    ```ts
    const selected = fileUpload._files();
    fileUpload.clear();
    ```

    Template bindings (`[files]="files"`) and the `files` passed to the header, content and file-label templates are unchanged. Programmatic reads depend on which value is wanted, so this is not suited to an automated codemod.

- **Changed**: the lists the component exposes are now replaced instead of mutated in place. Selecting or removing a file used to `push`/`splice` the same array; `_files`, `uploadedFiles` and `msgs` now receive a new array on every change. An array obtained earlier (from `onSelect`'s `currentFiles`, from a template context, or from `_files()`) is a snapshot and no longer reflects later selections or removals.

    **Before**

    ```ts
    const files = fileUpload.files; // later reflected removals
    ```

    **After**

    ```ts
    const files = fileUpload._files(); // read again after a change
    ```

    This depends on how the list is used, so it is not suited to an automated codemod.

- **Changed**: every other input (`name`, `url`, `method`, `multiple`, `accept`, `disabled`, `auto`, `withCredentials`, `maxFileSize`, the six `invalid…Message…` texts, `style`, `styleClass`, `previewWidth`, `chooseLabel`, `uploadLabel`, `cancelLabel`, `chooseIcon`, `uploadIcon`, `cancelIcon`, `showUploadButton`, `showCancelButton`, `mode`, `headers`, `customUpload`, `fileLimit`, `uploadStyleClass`, `cancelStyleClass`, `removeStyleClass`, `chooseStyleClass`, `chooseButtonProps`, `uploadButtonProps` and `cancelButtonProps`) is now a signal input; the nine `pTemplate` template fields (`_headerTemplate`, `_contentTemplate`, `_toolbarTemplate`, `_chooseIconTemplate`, `_uploadIconTemplate`, `_cancelIconTemplate`, `_emptyTemplate`, `_fileTemplate`, `_fileLabelTemplate`) are now `computed()`s; and `_files`, `uploadedFiles`, `msgs`, `progress`, `uploading`, `uploadedFileCount`, `dragHighlight`, `duplicateIEEvent` and `dragOverListener` are now `signal()`s. Template bindings are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned. `upload()`, `clear()`, `remove()`, `choose()` and the other methods are unchanged.

    **Before**

    ```ts
    const percent = fileUpload.progress;
    const done = fileUpload.uploadedFiles;
    ```

    **After**

    ```ts
    const percent = fileUpload.progress();
    const done = fileUpload.uploadedFiles();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the host pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, and the `pTemplate` templates are resolved by `computed()`s instead of `onAfterContentInit()`. Both hooks were removed from the class.
