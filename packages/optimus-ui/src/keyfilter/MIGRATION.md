## Breaking change: `KeyFilter`

- **Removed**: `isNavKeyPress()` method (dead — nothing in the directive or the library called it).

  **Before**
  ```ts
  const isNavigation = keyFilter.isNavKeyPress(event);
  ```

  **After**

  Delete the usage; there is no replacement. If the check is still needed, test the key of the event directly (`event.key === 'ArrowLeft'`, `'Enter'`, `'Tab'`, `'Escape'`, ...). Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Removed**: `_pattern` property (the backing field of the `pKeyFilter` input, which is now a signal input).

  **Before**
  ```ts
  const pattern = keyFilter._pattern;
  ```

  **After**
  ```ts
  const pattern = keyFilter.pattern();
  ```

- **Changed**: `pValidateOnly` and `pattern` (bound as `pKeyFilter`) are now signal inputs, `regex` is now a `computed()` derived from `pattern`, and `lastValue` is now a `signal()`. Template bindings (`[pKeyFilter]="x"`, `[pValidateOnly]="true"`) are unchanged, but reading them from code now requires a call, and `pattern` and `regex` can no longer be assigned.

  **Before**
  ```ts
  const regex = keyFilter.regex;
  const validateOnly = keyFilter.pValidateOnly;
  keyFilter.pattern = 'int';
  keyFilter.lastValue = '123';
  ```

  **After**
  ```ts
  const regex = keyFilter.regex();
  const validateOnly = keyFilter.pValidateOnly();
  // bind the pattern in the template instead: [pKeyFilter]="'int'"
  keyFilter.lastValue.set('123');
  ```

  Reads on a `KeyFilter` instance (`.regex` → `.regex()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.
