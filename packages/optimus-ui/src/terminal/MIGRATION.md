## Breaking change: `Terminal`

- **Removed**: `styleClass` input (deprecated, the host's own `[class]` binding already merges with a native `class`/`[class]` attribute on the element).

    **Before**

    ```html
    <p-terminal styleClass="my-terminal" prompt="$"></p-terminal>
    ```

    **After**

    ```html
    <p-terminal class="my-terminal" prompt="$"></p-terminal>
    ```

    This is a 1:1 attribute rename and is handled by the `styleclass-to-class` schematic, including the conflict case where an element already binds both `styleClass` and `class`/`[class]`.

- **Removed**: `$pcTerminal` property (dead — nothing in the library read it; it only exposed a parent `Terminal` injected through the private `TERMINAL_INSTANCE` token, which was removed with it).

    **Before**

    ```ts
    const parent = terminal.$pcTerminal;
    ```

    **After**

    Delete the usage; `Terminal` no longer exposes a parent terminal and there is no direct replacement. Usages are rare and need manual judgment, so this is not suited to an automated codemod.

- **Changed**: `welcomeMessage`, `prompt` and `response` are now signal inputs, and `commands`, `command` and `commandProcessed` are now `signal()`s. Template bindings (`welcomeMessage="Welcome"`, `[prompt]="prompt"`, `[response]="response"`) are unchanged, but reading these members from code now requires a call, including inside `pt` callbacks that receive `instance`, and the inputs can no longer be assigned.

    **Before**

    ```ts
    pt = { root: ({ instance }) => ({ class: instance.commands.length ? 'has-history' : 'is-empty' }) };
    const prompt = terminal.prompt;
    terminal.commands.push({ text: 'date' });
    terminal.response = 'Today';
    ```

    **After**

    ```ts
    pt = { root: ({ instance }) => ({ class: instance.commands().length ? 'has-history' : 'is-empty' }) };
    const prompt = terminal.prompt();
    terminal.commands.update((commands) => [...commands, { text: 'date' }]);
    terminalService.sendResponse('Today');
    ```

    Reads on a `Terminal` instance (`.commands` → `.commands()`) are a candidate for a `ts-morph` codemod, but the receiver's type must be resolved first, so a plain text search-and-replace is unsafe.

- **Changed**: the `response` input is applied from an `effect()`, so it reaches `commands` at the next change detection instead of synchronously when the binding is set, and reading it returns `string | undefined`. A response still updates the last entry of `commands` in place; `commands` receives a new array reference so the view updates on its own under `OnPush`.

- **Changed**: `container` is assigned at declaration, and the `responseHandler` subscription is created at declaration. The `onAfterViewInit()` and `onAfterViewChecked()` hooks were removed from the class: the root pass-through attributes and the scroll to the last response are refreshed from `afterEveryRender()`.
