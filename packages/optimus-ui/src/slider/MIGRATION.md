## Breaking change: `Slider`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes).

    **Before**

    ```html
    <p-slider [(ngModel)]="value" styleClass="w-56"></p-slider> <p-slider [(ngModel)]="value" [styleClass]="myClass"></p-slider>
    ```

    **After**

    ```html
    <p-slider [(ngModel)]="value" class="w-56"></p-slider> <p-slider [(ngModel)]="value" [class]="myClass"></p-slider>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-slider`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Removed**: `$pcSlider` property (dead — nothing in the library read it; it only exposed a parent `Slider` injected through the private `SLIDER_INSTANCE` token, which was removed with it) and `bottom` property (dead — never assigned nor read).

    **Before**

    ```ts
    const parent = slider.$pcSlider;
    ```

    **After**

    ```ts
    // No replacement: delete the usage.
    ```

    Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `animate`, `min`, `max`, `orientation`, `step`, `range`, `ariaLabel`, `ariaLabelledBy`, `tabindex` and `autofocus` are now signal inputs; `rangeStartLeft`, `rangeStartBottom`, `rangeEndLeft`, `rangeEndBottom`, `minVal`, `maxVal` and `dataP` are now `computed()`s instead of getters (`isVertical`, `getDiff` and `getOffset` are `computed()`s too, and are still read with a call); and `value`, `values`, `handleValue`, `handleValues`, `diff`, `offset`, `dragging`, `dragListener`, `mouseupListener`, `initX`, `initY`, `barWidth`, `barHeight`, `sliderHandleClick`, `handleIndex`, `startHandleValue`, `startx` and `starty` are now `signal()`s. Template bindings (`[min]="0"`, `[range]="true"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and they can no longer be assigned directly.

    **Before**

    ```ts
    const isHigh = slider.value > 50;
    const start = slider.handleValues[0];
    ```

    **After**

    ```ts
    const isHigh = slider.value() > 50;
    const start = slider.handleValues()[0];
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: in range mode the array written through `ngModel`/a form control is no longer mutated in place when a handle moves; `values` is replaced by a new array and the new `[min, max]` pair is still emitted through the model as before.

- **Changed**: the root pass-through attributes are refreshed from `afterEveryRender()` instead of `onAfterViewChecked()`, which was removed from the class.
