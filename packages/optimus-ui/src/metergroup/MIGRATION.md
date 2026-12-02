## Breaking change: `MeterGroup`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes).

  **Before**
  ```html
  <p-metergroup [value]="value" styleClass="my-metergroup"></p-metergroup>
  <p-metergroup [value]="value" [styleClass]="myClass"></p-metergroup>
  ```

  **After**
  ```html
  <p-metergroup [value]="value" class="my-metergroup"></p-metergroup>
  <p-metergroup [value]="value" [class]="myClass"></p-metergroup>
  ```

  This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-metergroup`, `p-meterGroup` and `p-meter-group`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Removed**: `$pcMeterGroup` property (dead — nothing in the library read it; it only exposed a parent `MeterGroup` injected through the private `METERGROUP_INSTANCE` token, which was removed with it).

  **Before**
  ```ts
  const parent = meterGroup.$pcMeterGroup;
  ```

  **After**

  Delete the usage; `MeterGroup` no longer exposes a parent meter group and there is no direct replacement. A component or directive placed inside a `MeterGroup` that needs the meter group instance can inject `PARENT_INSTANCE` from `@openng/optimus-ui/basecomponent` (without `skipSelf`), but this is not an equivalent of `$pcMeterGroup`, which pointed at a meter group enclosing another meter group. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `trackByFn()` method (dead — the template tracks its `@for` blocks by `$index` and nothing in the library called it).

  **Before**
  ```ts
  const key = meterGroup.trackByFn(index);
  ```

  **After**
  ```ts
  const key = index;
  ```

  Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `value`, `min`, `max`, `orientation`, `labelPosition` and `labelOrientation` are now signal inputs, and `vertical`, `dataP`, `_labelTemplate`, `_meterTemplate`, `_startTemplate`, `_endTemplate` and `_iconTemplate` are now `computed()`s. Template bindings (`[value]="value"`, `orientation="vertical"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

  **Before**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.orientation === 'vertical' ? 'is-vertical' : 'is-horizontal' }) };
  const max = meterGroup.max;
  ```

  **After**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.orientation() === 'vertical' ? 'is-vertical' : 'is-horizontal' }) };
  const max = meterGroup.max();
  ```

  Reads on a `MeterGroup` instance (`.max` → `.max()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: `totalPercent` and `percentages` are now `computed()`s. They were already called as functions (`meterGroup.totalPercent()`), so call sites are unchanged; both are now memoized on the `value` reference, so `percentages()` returns the same array until `value` changes, and mutating the bound array or its items in place is no longer picked up — bind a new array instead.

- **Changed**: the `onAfterContentInit()`, `onAfterViewInit()` and `onAfterViewChecked()` hooks were removed from the class: the `pTemplate` templates are resolved by `computed()`s, so they now follow templates added or removed after content init; the height of a vertical meter group is fixed from `afterNextRender()`, once the whole application has rendered instead of during the component's first change detection pass; and the host and root pass-through attributes are refreshed from `afterEveryRender()`. Neither callback runs during server-side rendering, so the fixed height and the `pt` host/root attributes are no longer part of the server-rendered HTML and are applied in the browser.

## Breaking change: `MeterGroupLabel`

- **Removed**: `labelPosition`, `min` and `max` inputs (dead — `MeterGroup` bound them but nothing in the label, its template or its styles read them; the label takes its percentages from the parent `MeterGroup`).

  **Before**
  ```html
  <p-meterGroupLabel [value]="value" [labelPosition]="labelPosition" [labelOrientation]="labelOrientation" [min]="min" [max]="max" />
  ```

  **After**
  ```html
  <p-meterGroupLabel [value]="value" [labelOrientation]="labelOrientation" />
  ```

  Remove the bindings. The `remove-dead-inputs` migration (`ng update @openng/optimus-ui`) removes them from `p-meterGroupLabel` and `p-metergrouplabel` automatically. Programmatic usages are not reported, since `labelPosition`, `min` and `max` are still inputs on `MeterGroup` and other components.

- **Changed**: `value`, `labelOrientation` and `iconTemplate` are now signal inputs and `dataP` is now a `computed()`. Template bindings are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`.

  **Before**
  ```ts
  pt = { labelList: ({ instance }) => ({ class: instance.labelOrientation === 'vertical' ? 'is-vertical' : 'is-horizontal' }) };
  ```

  **After**
  ```ts
  pt = { labelList: ({ instance }) => ({ class: instance.labelOrientation() === 'vertical' ? 'is-vertical' : 'is-horizontal' }) };
  ```

- **Changed**: the component now uses `ChangeDetectionStrategy.OnPush` instead of `Eager`. Its view is refreshed by its signal inputs and by the parent `MeterGroup` signals it reads, so mutating a bound `value` array or its items in place is no longer picked up — bind a new array instead.
