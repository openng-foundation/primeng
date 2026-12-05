## Breaking change: `DatePicker`

- **Removed**: `styleClass` input (deprecated since v20.0.0; the native `class` attribute replaces it, and Angular merges it with the component's host classes). `inputStyleClass`, `panelStyleClass`, `todayButtonStyleClass` and `clearButtonStyleClass` are unaffected.

    **Before**

    ```html
    <p-datepicker [(ngModel)]="date" styleClass="w-full md:w-56"></p-datepicker> <p-datepicker [(ngModel)]="date" [styleClass]="myClass"></p-datepicker>
    ```

    **After**

    ```html
    <p-datepicker [(ngModel)]="date" class="w-full md:w-56"></p-datepicker> <p-datepicker [(ngModel)]="date" [class]="myClass"></p-datepicker>
    ```

    This is a 1:1 attribute rename and is automated by the `styleclass-to-class` migration (`ng update`), which now covers `p-datepicker`, `p-datePicker` and `p-date-picker`. A tag that already has its own `[class]` binding next to `[styleClass]` is reported for manual review instead of being rewritten.

- **Removed**: `showTransitionOptions` and `hideTransitionOptions` inputs (deprecated since v21.0.0). Nothing read them: the show and hide animation is driven by `motionOptions`.

    **Before**

    ```html
    <p-datepicker [(ngModel)]="date" showTransitionOptions="150ms" hideTransitionOptions="100ms"></p-datepicker>
    ```

    **After**

    ```html
    <p-datepicker [(ngModel)]="date"></p-datepicker>
    ```

    The bindings had no effect, so they are deleted outright by the `remove-dead-inputs` migration (`ng update`), which now covers `p-datepicker`, `p-datePicker` and `p-date-picker`. Reads and writes of these properties from code are reported for manual review.

- **Changed**: every input is now a signal input. Input bindings in templates are unchanged, but reading an input now requires a call, both from code and from a template that reads it through a reference to the component (`datePicker.inline()` instead of `datePicker.inline`), including inside `pt` callbacks that receive `instance`; the inputs can no longer be assigned.

    **Before**

    ```ts
    datePicker.minDate = new Date();
    const mode = datePicker.selectionMode;
    ```

    **After**

    ```ts
    fixture.componentRef.setInput('minDate', new Date()); // or bind [minDate] in the template
    const mode = datePicker.selectionMode();
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Removed**: the backing fields of the former accessor inputs: `_dateFormat`, `_hourFormat`, `_minDate`, `_maxDate`, `_disabledDates`, `_disabledDays`, `_showTime`, `_responsiveOptions`, `_numberOfMonths`, `_firstDayOfWeek`, `_view` and `_defaultDate`. Read the input instead (`datePicker.minDate()`).

- **Changed**: what the accessor inputs did when they were set now runs in effects, after the change detection pass in which the binding changed instead of during the binding itself:
    - `dateFormat`, `hourFormat`: the input field is formatted again. Not on creation, as before.
    - `minDate`, `maxDate`, `disabledDates`, `disabledDays`: the months are built again. Not on creation, as before.
    - `showTime`: the time is initialised if it was not yet, and the input field is formatted again. On creation this runs only when `showTime` is bound to a value, as before, but now after `onInit()` instead of before it.
    - `responsiveOptions`, `numberOfMonths`: the responsive style element is created again. Not on creation, where `onInit()` creates it.
    - `firstDayOfWeek`: the week days are built again. On creation this runs only when `firstDayOfWeek` is bound to a value.
    - `defaultDate`: the calendar moves to the new date. Not on creation, as before.
    - `view`: `currentView` is a `linkedSignal()` that follows `view` and can still be changed by `setCurrentView()`.

    Code that set one of these inputs and read the result in the same synchronous block needs a change detection pass in between (`fixture.detectChanges()` or `await fixture.whenStable()` in a test).

- **Changed**: the state of the component is now held in `signal()`s: `value`, `months`, `weekDays`, `currentMonth`, `currentYear`, `currentHour`, `currentMinute`, `currentSecond`, `pm`, `currentView`, `overlayVisible`, `overlay`, `overlayMinWidth`, `inputFieldValue`, `focus`, `yearOptions`, `navigationState`, `mask`, `responsiveStyleElement`, `scrollHandler`, `timePickerTimer`, `initialized`, `isKeydown`, `isMonthNavigate`, `preventFocus`, `_focusKey` and the listener handles (`documentClickListener`, `documentResizeListener`, `maskClickListener`, `animationEndListener`). The `pTemplate` template fields (`_dateTemplate`, `_headerTemplate`, `_footerTemplate`, `_disabledDateTemplate`, `_decadeTemplate`, `_inputIconTemplate`, `_buttonBarTemplate` and the icon templates) are now `computed()`s. Reading these members requires a call and writing them goes through `.set()`. The methods (`toggle()`, `showOverlay()`, `hideOverlay()`, `clear()`, `updateModel()`, `updateInputfield()`, `formatDate()`, `parseDate()`, …) are unchanged.

    **Before**

    ```ts
    if (datePicker.overlayVisible) {
        datePicker.hideOverlay();
    }
    const month = datePicker.currentMonth;
    datePicker.currentView = 'month';
    ```

    **After**

    ```ts
    if (datePicker.overlayVisible()) {
        datePicker.hideOverlay();
    }
    const month = datePicker.currentMonth();
    datePicker.currentView.set('month');
    ```

    This depends on how each member is used, so it is not suited to an automated codemod.

- **Changed**: `contentViewChild` is now a signal query (`datePicker.contentViewChild()?.nativeElement`), and the `content` setter that received the panel element was removed. Its logic runs in an effect on the query.

- **Changed**: `attributeSelector`, `panelId` and `ticksTo1970` are set when the component is constructed instead of in `onInit()`. `ticksTo1970` used to be set only for `view="date"`, so the `!` date format now also works in the month and year views.

- **Removed**: members that nothing assigned or read: `dates`, `calendarElement`, `selectElement`, `todayElement`, `focusElement`, `preventDocumentListener`, `_yearRange`, `_locale` and its `locale` getter, a stray `p` field, `translationSubscription` (the subscription now ends with the component through `takeUntilDestroyed()`), and `$pcDatePicker`.

- **Removed**: the `onAfterContentInit()` and `onAfterViewChecked()` hooks. The first only filled the `pTemplate` fields; the second set the host pass-through attributes, which now happens in `afterEveryRender()`.
