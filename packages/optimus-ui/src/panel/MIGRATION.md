## Breaking change: `Panel`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes).

    **Before**

    ```html
    <p-panel header="Details" styleClass="my-panel"></p-panel> <p-panel header="Details" [styleClass]="myClass"></p-panel>
    ```

    **After**

    ```html
    <p-panel header="Details" class="my-panel"></p-panel> <p-panel header="Details" [class]="myClass"></p-panel>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-panel`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Removed**: `transitionOptions` input (`@deprecated` since v21.0.0 and dead — nothing read it; the toggle animation is driven by `motionOptions`).

    **Before**

    ```html
    <p-panel header="Details" [toggleable]="true" transitionOptions="300ms"></p-panel>
    ```

    **After**

    ```html
    <p-panel header="Details" [toggleable]="true"></p-panel>
    ```

    Removing the binding is automated by the `remove-dead-inputs` migration (`ng update`), which now covers `p-panel`. `transitionOptions` is still a live input on other components (e.g. Dialog), so programmatic usages are not reported.

- **Removed**: `$pcPanel` property (dead — nothing in the library read it; it only exposed a parent `Panel` injected through the private `PANEL_INSTANCE` token, which was removed with it).

    **Before**

    ```ts
    const parent = panel.$pcPanel;
    ```

    **After**

    ```ts
    // No replacement: delete the usage.
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `collapsed` is now a read-only signal input and no longer holds the current state. The current state lives in `_collapsed`, which follows the input until the panel is toggled, as on Fieldset. `collapsedChange` and two-way binding (`[(collapsed)]`) are unchanged.

    **Before**

    ```ts
    const isCollapsed = panel.collapsed;
    panel.collapsed = true;
    ```

    **After**

    ```ts
    const isCollapsed = panel._collapsed();
    panel.collapse(); // or bind [collapsed] / [(collapsed)] in the template
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: `id`, `toggleable`, `header` (the `_header` property), `iconPos`, `showHeader`, `toggler` and `toggleButtonProps` are now signal inputs, and `buttonAriaLabel`, `dataP`, `_headerTemplate`, `_iconsTemplate`, `_contentTemplate`, `_footerTemplate` and `_headerIconsTemplate` are now `computed()`s. Template bindings are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

    **Before**

    ```ts
    const title = panel._header;
    const id = panel.id;
    ```

    **After**

    ```ts
    const title = panel._header();
    const id = panel.id();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the root pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, and the `pTemplate` templates are resolved by `computed()`s instead of `onAfterContentInit()`. Both hooks were removed from the class.
