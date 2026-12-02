## Breaking change: `UIChart`

- **Removed**: `$pcChart` property (dead — nothing in the library read it; it only exposed a parent `UIChart` injected through the private `CHART_INSTANCE` token, which was removed with it).

  **Before**
  ```ts
  const parent = chart.$pcChart;
  ```

  **After**

  Delete the usage; `UIChart` no longer exposes a parent chart and there is no direct replacement. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `isBrowser` and `initialized` properties (dead — `isBrowser` was never assigned and always `false`, `initialized` was written but never read by the component).

  **Before**
  ```ts
  if (chart.initialized) {
      chart.refresh();
  }
  ```

  **After**
  ```ts
  if (chart.chart()) {
      chart.refresh();
  }
  ```

  `chart()` holds the Chart.js instance once the chart has been created, which is what `initialized` stood for. `isBrowser` has no replacement; use `isPlatformBrowser()` from `@angular/common`.

- **Removed**: `_data` and `_options` properties (the backing fields of the `data` and `options` inputs, which are now signal inputs).

  **Before**
  ```ts
  const data = chart._data;
  ```

  **After**
  ```ts
  const data = chart.data();
  ```

- **Changed**: `type`, `plugins`, `width`, `height`, `responsive`, `ariaLabel`, `ariaLabelledBy`, `data` and `options` are now signal inputs, and `chart` (the Chart.js instance) is now a `signal()`. Template bindings (`[data]="x"`, `[options]="y"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

  **Before**
  ```ts
  chart.chart.update('none');
  const type = chart.type;
  chart.data = nextData;
  ```

  **After**
  ```ts
  chart.chart().update('none');
  const type = chart.type();
  // bind the data in the template instead: [data]="nextData"
  ```

  Reads on a `UIChart` instance (`.chart` → `.chart()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: the chart is now created from `afterNextRender()` instead of the `onAfterViewInit()` hook, and the root pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`. Both hooks were removed from the class.

  **Before**
  ```ts
  chart.onAfterViewInit();
  ```

  **After**
  ```ts
  chart.initChart();
  ```

  Calling the hooks by hand is rare and the right replacement depends on why they were called, so this is not suited to an automated codemod.
