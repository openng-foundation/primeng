## Breaking change: `Badge`

- **Removed**: `styleClass` input (deprecated since v20; the native `class` attribute replaces it, and Angular merges it with the component's host classes).

  **Before**
  ```html
  <p-badge value="2" styleClass="my-badge"></p-badge>
  <p-badge value="2" [styleClass]="myClass"></p-badge>
  ```

  **After**
  ```html
  <p-badge value="2" class="my-badge"></p-badge>
  <p-badge value="2" [class]="myClass"></p-badge>
  ```

  This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-badge`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Removed**: `$pcBadge` property (dead — nothing in the library read it; it only exposed a parent `Badge` injected through the private `BADGE_INSTANCE` token, which was removed with it).

  **Before**
  ```ts
  const parent = badge.$pcBadge;
  ```

  **After**

  Delete the usage; `Badge` no longer exposes a parent badge and there is no direct replacement. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `dataP` is now a `computed()` (`badge.dataP` → `badge.dataP()`). The `onAfterViewChecked` method was removed; the PassThrough attributes of the host are applied after every render.

## Breaking change: `BadgeDirective`

- **Removed**: `$pcBadgeDirective` property (dead — nothing in the library read it; it only exposed a parent `BadgeDirective` injected through the private `BADGE_DIRECTIVE_INSTANCE` token, which was removed with it).

  **Before**
  ```ts
  const parent = badgeDirective.$pcBadgeDirective;
  ```

  **After**

  Delete the usage; there is no direct replacement. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `badgeDisabled` (class member `disabled`), `badgeSize`, `size`, `severity`, `value`, `badgeStyle` and `badgeStyleClass` are now signal inputs. Template bindings (`[value]="x"`, `value="x"`) are unchanged, but reading them from code now requires a call, and they can no longer be assigned on the instance. `size` is no longer a getter/setter and its `_size` backing field was removed; it stays deprecated in favor of `badgeSize` and logs its deprecation message each time it receives a value other than `undefined`.

  **Before**
  ```ts
  const value = badgeDirective.value;
  badgeDirective.severity = 'danger';
  ```

  **After**
  ```ts
  const value = badgeDirective.value();
  ```
  ```html
  <button pBadge [value]="count" [severity]="severity"></button>
  ```

- **Changed**: a `badgeSize` change after the first render now updates the size classes of the rendered badge (previously only a change of the deprecated `size` did). The badge keeps exactly one size class, including for `small`; `badgeSize` wins over the deprecated `size` when both are set.

- **Changed**: the internal state member `badgeEl` is now a signal (`.badgeEl` → `.badgeEl()`). The `onChanges` and `onAfterViewInit` methods were removed; the badge is rendered after the first render and updated by effects when an input changes.

  Reads on a `BadgeDirective` instance are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.
