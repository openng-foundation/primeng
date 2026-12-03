## Breaking change: `OrganizationChart`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes). The `styleClass` property of a `TreeNode` is unchanged.

    **Before**

    ```html
    <p-organizationchart [value]="data" styleClass="my-chart"></p-organizationchart> <p-organizationchart [value]="data" [styleClass]="myClass"></p-organizationchart>
    ```

    **After**

    ```html
    <p-organizationchart [value]="data" class="my-chart"></p-organizationchart> <p-organizationchart [value]="data" [class]="myClass"></p-organizationchart>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-organizationchart`, `p-organizationChart` and `p-organization-chart`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Changed**: the `selection` input and the `selectionChange` output are now a single `model()`. Template usage (`[selection]`, `(selectionChange)`, `[(selection)]`) is unchanged, but `selection` is read with a call and written with `.set()` from code. `selectionChange` is now emitted when the selection is written, so on a node click it fires before `onNodeSelect`/`onNodeUnselect` instead of after.

    **Before**

    ```ts
    const selected = chart.selection;
    chart.selection = node;
    ```

    **After**

    ```ts
    const selected = chart.selection();
    chart.selection.set(node);
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Removed**: `selectionSource$` observable, `_selection` and `initialized` properties on `OrganizationChart`, and the `subscription` property on `OrganizationChartNode` (superseded — they existed only to tell the nodes to re-render when the selection changed; the nodes now read the `selection` signal directly).

    **Before**

    ```ts
    chart.selectionSource$.subscribe(() => refresh());
    ```

    **After**

    ```ts
    effect(() => {
        chart.selection();
        refresh();
    });
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `root`, `first` and `last` inputs on `OrganizationChartNode` (dead — nothing bound or read them), and the `$pcOrganizationChart` property on `OrganizationChart` (dead — nothing in the library read it; it only exposed a parent `OrganizationChart` injected through the private `ORGANIZATIONCHART_INSTANCE` token, which was removed with it).

    **Before**

    ```html
    <table pOrganizationChartNode [node]="node" [root]="true"></table>
    ```

    **After**

    ```html
    <table pOrganizationChartNode [node]="node"></table>
    ```

    `OrganizationChartNode` is an internal building block that is rarely used directly, so this is not covered by an automated codemod: delete the bindings.

- **Changed**: `value`, `selectionMode`, `collapsible` and `preserveSpace` on `OrganizationChart` and `node` and `collapsible` on `OrganizationChartNode` are now signal inputs, and `templateMap` and `_togglerIconTemplate` on `OrganizationChart` are now `computed()`s. `root`, `leaf` and `colspan` stay getters, because they read `TreeNode` data that can be mutated in place. Template bindings are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and they can no longer be assigned.

    **Before**

    ```ts
    const mode = chart.selectionMode;
    const templates = chart.templateMap;
    ```

    **After**

    ```ts
    const mode = chart.selectionMode();
    const templates = chart.templateMap();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: the root pass-through attributes are refreshed from `afterEveryRender()` instead of `ngAfterViewChecked()`, and the `pTemplate` templates are resolved by `computed()`s instead of `onAfterContentInit()`. Both hooks were removed from the class, as was `onDestroy()` on `OrganizationChartNode`.
