## Breaking change: `Image`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes).

    **Before**

    ```html
    <p-image [src]="src" styleClass="shadow-md"></p-image> <p-image [src]="src" [styleClass]="myClass"></p-image>
    ```

    **After**

    ```html
    <p-image [src]="src" class="shadow-md"></p-image> <p-image [src]="src" [class]="myClass"></p-image>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-image`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Removed**: `showTransitionOptions` and `hideTransitionOptions` inputs (`@deprecated` since v21.0.0 and dead — nothing read them; the preview animation is driven by `motionOptions` and `maskMotionOptions`).

    **Before**

    ```html
    <p-image [src]="src" [preview]="true" showTransitionOptions="150ms" [hideTransitionOptions]="hideOptions"></p-image>
    ```

    **After**

    ```html
    <p-image [src]="src" [preview]="true"></p-image>
    ```

    Removing the bindings is automated by the `remove-dead-inputs` migration (`ng update`), which now covers `p-image`. Programmatic reads or writes of these properties are reported for manual review instead of being rewritten.

- **Removed**: `$pcImage` property (dead — nothing in the library read it; it only exposed a parent `Image` injected through the private `IMAGE_INSTANCE` token, which was removed with it).

    **Before**

    ```ts
    const parent = image.$pcImage;
    ```

    **After**

    ```ts
    // No replacement: delete the usage.
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `imageClass`, `imageStyle`, `src`, `srcSet`, `sizes`, `previewImageSrc`, `previewImageSrcSet`, `previewImageSizes`, `alt`, `width`, `height`, `loading` and `preview` are now signal inputs; `isZoomOutDisabled`, `isZoomInDisabled`, `imagePreviewStyle` and the `_indicatorTemplate`, `_rotateRightIconTemplate`, `_rotateLeftIconTemplate`, `_zoomOutIconTemplate`, `_zoomInIconTemplate`, `_closeIconTemplate`, `_imageTemplate` and `_previewTemplate` template fields are now `computed()`s; and `maskVisible`, `previewVisible`, `rotate`, `scale`, `previewClick`, `container` and `wrapper` are now `signal()`s. Template bindings (`[src]="x"`, `[preview]="true"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and they can no longer be assigned directly.

    **Before**

    ```ts
    if (image.previewVisible && !image.isZoomInDisabled) {
        image.scale = 1.2;
    }
    ```

    **After**

    ```ts
    if (image.previewVisible() && !image.isZoomInDisabled()) {
        image.scale.set(1.2);
    }
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the root pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, and the `pTemplate` templates are resolved by `computed()`s instead of `onAfterContentInit()`. Both hooks were removed from the class.
