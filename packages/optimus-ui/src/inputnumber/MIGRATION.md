## Breaking change: `InputNumber`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes).

  **Before**
  ```html
  <p-inputnumber [(ngModel)]="value" styleClass="w-full"></p-inputnumber>
  <p-inputnumber [(ngModel)]="value" [styleClass]="myClass"></p-inputnumber>
  ```

  **After**
  ```html
  <p-inputnumber [(ngModel)]="value" class="w-full"></p-inputnumber>
  <p-inputnumber [(ngModel)]="value" [class]="myClass"></p-inputnumber>
  ```

  This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-inputnumber`, `p-inputNumber` and `p-input-number`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Removed**: `constructParser()`, `updateConstructParser()` and the `initialized` property (superseded — the parser state they rebuilt by hand whenever a formatting input changed is now a set of `computed()`s that recompute on their own, so there is nothing left to trigger).

  **Before**
  ```ts
  inputNumber.locale = 'de-DE';
  inputNumber.constructParser();
  const parsed = inputNumber.parseValue('1.234,5');
  ```

  **After**
  ```html
  <p-inputnumber [(ngModel)]="value" [locale]="locale"></p-inputnumber>
  ```
  ```ts
  this.locale = 'de-DE';
  const parsed = inputNumber.parseValue('1.234,5');
  ```

  Delete the `constructParser()` / `updateConstructParser()` call and bind the formatting input instead; `parseValue()` and `formatValue()` always read the current parser. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `getDecimalExpression()`, `getDecimalChar()`, `getGroupingExpression()`, `getMinusSignExpression()`, `getCurrencyExpression()`, `getPrefixExpression()` and `getSuffixExpression()` (superseded — they were only called by `constructParser()` to fill the fields below, which now compute the same values themselves).

  | Removed method | Read instead |
  |---|---|
  | `getDecimalExpression()` | `_decimal()` |
  | `getDecimalChar()` | `_decimalChar()` |
  | `getGroupingExpression()` | `_group()` (and `groupChar()` for the character it also stored) |
  | `getMinusSignExpression()` | `_minusSign()` |
  | `getCurrencyExpression()` | `_currency()` |
  | `getPrefixExpression()` | `_prefix()` (and `prefixChar()`) |
  | `getSuffixExpression()` | `_suffix()` (and `suffixChar()`) |

  **Before**
  ```ts
  const decimal = inputNumber.getDecimalChar();
  ```

  **After**
  ```ts
  const decimal = inputNumber._decimalChar();
  ```

  A straight call rename per the table, so it is a candidate for a `ts-morph` codemod once the receiver is resolved to an `InputNumber`; usages outside the library are expected to be rare.

- **Removed**: `$pcInputNumber` property (dead — nothing in the library read it; it only exposed a parent `InputNumber` injected through the private `INPUTNUMBER_INSTANCE` token, which was removed with it).

  **Before**
  ```ts
  const parent = inputNumber.$pcInputNumber;
  ```

  **After**

  Delete the usage; there is no direct replacement. The closest member is `$parentInstance`, inherited from `BaseComponent`, which is the nearest enclosing Optimus UI component of any kind. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: every input (`showButtons`, `format`, `buttonLayout`, `inputId`, `placeholder`, `tabindex`, `title`, `ariaLabelledBy`, `ariaDescribedBy`, `ariaLabel`, `ariaRequired`, `autocomplete`, `incrementButtonClass`, `decrementButtonClass`, `incrementButtonIcon`, `decrementButtonIcon`, `readonly`, `allowEmpty`, `locale`, `localeMatcher`, `mode`, `currency`, `currencyDisplay`, `useGrouping`, `minFractionDigits`, `maxFractionDigits`, `prefix`, `suffix`, `inputStyle`, `inputStyleClass`, `showClear`, `autofocus`) is now a signal input. `value`, `focused`, `isSpecialChar`, `lastValue` and `timer` are now `signal()`s. `numberFormat`, `groupChar`, `prefixChar`, `suffixChar`, `_numeral`, `_decimal`, `_decimalChar`, `_group`, `_minusSign`, `_currency`, `_prefix`, `_suffix`, `_index`, `_clearIconTemplate`, `_incrementButtonIconTemplate`, `_decrementButtonIconTemplate` and `dataP` are now `computed()`s. Template bindings (`[showButtons]="true"`, `mode="currency"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the signal inputs can no longer be assigned. The state signals are written with `.set()`; a plain assignment on an untyped receiver would silently replace the signal.

  **Before**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.showButtons ? 'has-buttons' : 'no-buttons' }) };
  const current = inputNumber.value;
  inputNumber.value = 5;
  inputNumber.showButtons = true;
  ```

  **After**
  ```ts
  pt = { root: ({ instance }) => ({ class: instance.showButtons() ? 'has-buttons' : 'no-buttons' }) };
  const current = inputNumber.value();
  inputNumber.value.set(5);
  ```
  ```html
  <p-inputnumber [(ngModel)]="value" [showButtons]="true"></p-inputnumber>
  ```

  Reads on an `InputNumber` instance (`.showButtons` → `.showButtons()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: `getOptions()`, `formattedValue()`, `allowMinusSign()` and `isDecimalMode()` are now `computed()`s instead of methods. They are called exactly as before, so no change is needed at call sites; only code that replaced them on an instance, spied on them through the prototype or overrode them in a subclass is affected (an override must now be a `computed()` field as well, and `super.getOptions()` no longer exists). `getOptions()` also returns the same memoized object until one of its inputs changes instead of a fresh object per call, so treat the result as read-only and spread it before changing anything.

- **Changed**: the parser is computed lazily, on first read, instead of eagerly in `onInit()`. An invalid combination of formatting inputs (for example `mode="currency"` without `currency`) therefore makes `Intl.NumberFormat` throw when the value is first formatted or parsed rather than during initialization.

- **Changed**: the `onChanges()`, `onAfterContentInit()` and `onAfterViewChecked()` hooks were removed from the class: the parser follows its inputs through `computed()`s, the `pTemplate` icon templates are resolved by `computed()`s, so they now follow templates added or removed after content init, and the host and root pass-through attributes are refreshed from `afterEveryRender()`. That callback does not run during server-side rendering, so the `pt` host/root attributes are no longer part of the server-rendered HTML and are applied in the browser.

- **Changed**: the component no longer redeclares `injector`; `inputNumber.injector` still resolves to the `Injector` inherited from `BaseComponent`.
