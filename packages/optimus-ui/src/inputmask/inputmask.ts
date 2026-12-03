/*
    Port of jQuery MaskedInput by DigitalBush as a Native Angular2 Component in Typescript without jQuery
    https://github.com/digitalBush/jquery.maskedinput/

    Copyright (c) 2007-2014 Josh Bush (digitalbush.com)

    Permission is hereby granted, free of charge, to any person
    obtaining a copy of this software and associated documentation
    files (the "Software"), to deal in the Software without
    restriction, including without limitation the rights to use,
    copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the
    Software is furnished to do so, subject to the following
    conditions:

    The above copyright notice and this permission notice shall be
    included in all copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
    EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
    OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
    NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
    HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
    WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
    FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
    OTHER DEALINGS IN THE SOFTWARE.
*/
import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
    afterEveryRender,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    Directive,
    effect,
    ElementRef,
    forwardRef,
    inject,
    input,
    NgModule,
    output,
    signal,
    TemplateRef,
    untracked,
    ViewEncapsulation,
    contentChild,
    contentChildren,
    viewChild
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { getUserAgent, isClient } from '@openng/optimus-ui-utils';
import { PrimeTemplate, SharedModule } from '@openng/optimus-ui/api';
import { AutoFocus } from '@openng/optimus-ui/autofocus';
import { BaseComponent, PARENT_INSTANCE } from '@openng/optimus-ui/basecomponent';
import { BaseInput } from '@openng/optimus-ui/baseinput';
import { Bind, BindModule } from '@openng/optimus-ui/bind';
import { TimesIcon } from '@openng/optimus-ui/icons';
import { InputText } from '@openng/optimus-ui/inputtext';
import { Nullable } from '@openng/optimus-ui/ts-helpers';
import type { Caret } from '@openng/optimus-ui/types/inputmask';
import { InputMaskPassThrough } from '@openng/optimus-ui/types/inputmask';
import { InputMaskStyle } from './style/inputmaskstyle';

/**
 * InputMask directive is applied directly to input elements to enable masked input.
 * @group Components
 */
@Directive({
    selector: '[pInputMask]',
    providers: [InputMaskStyle, { provide: PARENT_INSTANCE, useExisting: InputMaskDirective }],
    host: {
        '[class.p-inputmask]': '!$unstyled()'
    }
})
export class InputMaskDirective extends BaseComponent<InputMaskPassThrough> {
    _componentStyle = inject(InputMaskStyle);

    /**
     * Used to pass attributes to DOM elements inside the InputMask directive.
     * @defaultValue undefined
     * @group Props
     */
    pInputMaskPT = input<any>();

    /**
     * Indicates whether the component should be rendered without styles.
     * @defaultValue undefined
     * @group Props
     */
    pInputMaskUnstyled = input<boolean | undefined>();

    /**
     * Mask pattern.
     * @group Props
     */
    pInputMask = input<string>();

    /**
     * Placeholder character in mask, default is underscore.
     * @group Props
     */
    slotChar = input<string>('_');

    /**
     * Clears the incomplete value on blur.
     * @group Props
     */
    autoClear = input<boolean, boolean>(true, { transform: booleanAttribute });

    /**
     * Regex pattern for alpha characters.
     * @group Props
     */
    characterPattern = input<string>('[A-Za-z]');

    /**
     * When present, it specifies that whether to clean buffer value from model.
     * @group Props
     */
    keepBuffer = input<boolean, boolean>(false, { transform: booleanAttribute });

    /**
     * Callback to invoke when the mask is completed.
     * @group Emits
     */
    onCompleteEvent = output<void>({ alias: 'onComplete' });

    /**
     * Callback to invoke when value changes, emits unmasked value.
     * @group Emits
     */
    onUnmaskedChange = output<string>();

    defs = signal<Nullable<{ [klass: string]: any }>>(undefined);
    tests = signal<RegExp[] | any>(undefined);
    partialPosition = signal<Nullable<number>>(undefined);
    firstNonMaskPos = signal<Nullable<number>>(undefined);
    lastRequiredNonMaskPos = signal<Nullable<number>>(undefined);
    len = signal<Nullable<number>>(undefined);
    oldVal = signal<Nullable<string>>(undefined);
    buffer = signal<string[] | any>(undefined);
    defaultBuffer = signal<Nullable<string>>(undefined);
    focusText = signal<Nullable<string>>(undefined);
    caretTimeoutId = signal<any>(undefined);
    androidChrome = signal<boolean>(true);
    focused = signal<Nullable<boolean>>(undefined);

    private _inputElement = signal<HTMLInputElement | null>(null);
    private _listeners = signal<(() => void)[]>([]);

    private isInputVisible(input: HTMLInputElement): boolean {
        const style = getComputedStyle(input);
        return style.display !== 'none' && style.visibility !== 'hidden';
    }

    private get inputElement(): HTMLInputElement {
        if (!this._inputElement()) {
            const host = this.el.nativeElement;
            this._inputElement.set(host.querySelector('[data-p-maskable]') || Array.from(host.querySelectorAll('input')).find((input: HTMLInputElement) => this.isInputVisible(input)) || host);
        }
        return this._inputElement() as HTMLInputElement;
    }

    constructor() {
        super();

        effect(() => {
            const pt = this.pInputMaskPT();
            pt && this.directivePT.set(pt);
        });

        effect(() => {
            this.pInputMaskUnstyled() && this.directiveUnstyled.set(this.pInputMaskUnstyled());
        });

        effect(() => {
            const maskValue = this.pInputMask();
            if (maskValue) {
                this.initMask();
            }
        });

        if (isPlatformBrowser(this.platformId)) {
            const ua = navigator.userAgent;
            this.androidChrome.set(/chrome/i.test(ua) && /android/i.test(ua));
        }
    }

    onAfterViewInit() {
        if (isPlatformBrowser(this.platformId) && this.inputElement) {
            const events: [string, (e: Event) => void][] = [
                ['focus', (e) => this.onInputFocus(e)],
                ['blur', (e) => this.onInputBlur(e)],
                ['keydown', (e) => this.onInputKeydown(e as KeyboardEvent)],
                ['keypress', (e) => this.onKeyPress(e as KeyboardEvent)],
                ['input', (e) => this.onInputChange(e)],
                ['paste', (e) => this.onPaste(e)]
            ];

            events.forEach(([event, handler]) => {
                this.inputElement.addEventListener(event, handler);
                this._listeners().push(() => this.inputElement.removeEventListener(event, handler));
            });
        }
    }

    onDestroy() {
        this._listeners().forEach((unlisten) => unlisten());
    }

    initMask() {
        const maskValue = this.pInputMask();
        if (!maskValue) {
            return;
        }

        const tests: any[] = [];
        let partialPosition = maskValue.length;
        let len = maskValue.length;
        let firstNonMaskPos: Nullable<number> = null;
        let lastRequiredNonMaskPos = this.lastRequiredNonMaskPos();
        const defs = {
            '9': '[0-9]',
            a: this.characterPattern(),
            '*': `${this.characterPattern()}|[0-9]`
        };

        const maskTokens = maskValue.split('');
        for (let i = 0; i < maskTokens.length; i++) {
            const c = maskTokens[i];
            if (c == '?') {
                len--;
                partialPosition = i;
            } else if (defs[c]) {
                tests.push(new RegExp(defs[c]));
                if (firstNonMaskPos === null) {
                    firstNonMaskPos = tests.length - 1;
                }
                if (i < partialPosition) {
                    lastRequiredNonMaskPos = tests.length - 1;
                }
            } else {
                tests.push(null);
            }
        }

        this.tests.set(tests);
        this.partialPosition.set(partialPosition);
        this.len.set(len);
        this.firstNonMaskPos.set(firstNonMaskPos);
        this.lastRequiredNonMaskPos.set(lastRequiredNonMaskPos);
        this.defs.set(defs);

        const buffer: string[] = [];
        for (let i = 0; i < maskTokens.length; i++) {
            const c = maskTokens[i];
            if (c != '?') {
                if (defs[c]) buffer.push(this.getPlaceholder(i));
                else buffer.push(c);
            }
        }
        this.buffer.set(buffer);
        this.defaultBuffer.set(buffer.join(''));
    }

    onInputFocus(event: Event) {
        if (this.inputElement.readOnly || !this.pInputMask()) {
            return;
        }

        this.focused.set(true);
        this.focusText.set(this.inputElement.value);

        clearTimeout(this.caretTimeoutId());
        const pos = this.checkVal();

        this.caretTimeoutId.set(
            setTimeout(() => {
                if (this.inputElement !== this.inputElement.ownerDocument.activeElement) {
                    return;
                }
                this.writeBuffer();
                if (pos == this.pInputMask()?.replace('?', '').length) {
                    this.caret(0, pos);
                } else {
                    this.caret(pos);
                }
            }, 10)
        );
    }

    onInputBlur(e: Event) {
        if (!this.pInputMask()) {
            return;
        }

        this.focused.set(false);

        // Validate/finalize value on blur (clear incomplete if autoClear)
        if (!this.keepBuffer()) {
            const valueBefore = this.inputElement.value;
            this.checkVal();

            // If value changed, dispatch input event so ngModel gets updated
            if (this.inputElement.value !== valueBefore) {
                this.dispatchInputEvent();
            }
        }
    }

    onInputKeydown(e: KeyboardEvent) {
        if (this.inputElement.readOnly || !this.pInputMask()) {
            return;
        }

        const k = e.which || e.keyCode;
        let pos: Caret;
        let begin: number;
        let end: number;
        let iPhone = false;

        if (isPlatformBrowser(this.platformId)) {
            iPhone = /iphone/i.test(getUserAgent());
        }
        this.oldVal.set(this.inputElement.value);

        // backspace, delete, and escape get special treatment
        if (k === 8 || k === 46 || (iPhone && k === 127)) {
            pos = this.caret() as Caret;
            begin = pos.begin;
            end = pos.end;

            if (end - begin === 0) {
                begin = k !== 46 ? this.seekPrev(begin) : (end = this.seekNext(begin - 1));
                end = k === 46 ? this.seekNext(end) : end;
            }

            this.clearBuffer(begin, end);
            if (this.keepBuffer()) {
                this.shiftL(begin, end - 2);
            } else {
                this.shiftL(begin, end - 1);
            }

            // Dispatch input event to notify parent components (like DatePicker)
            this.dispatchInputEvent();

            e.preventDefault();
        } else if (k === 13) {
            // enter
            this.onInputBlur(e);
        } else if (k === 27) {
            // escape
            this.inputElement.value = this.focusText() as string;
            this.caret(0, this.checkVal());

            e.preventDefault();
        }
    }

    onKeyPress(e: KeyboardEvent) {
        if (this.inputElement.readOnly || !this.pInputMask()) {
            return;
        }

        const k = e.which || e.keyCode;
        const pos = this.caret() as Caret;
        let p: number;
        let c: string;
        let next: number;
        let completed!: boolean;

        if (e.ctrlKey || e.altKey || e.metaKey || k < 32 || (k > 34 && k < 41)) {
            return;
        } else if (k && k !== 13) {
            if (pos.end - pos.begin !== 0) {
                this.clearBuffer(pos.begin, pos.end);
                this.shiftL(pos.begin, pos.end - 1);
            }

            p = this.seekNext(pos.begin - 1);
            if (p < (this.len() as number)) {
                c = String.fromCharCode(k);
                if (this.tests()[p].test(c)) {
                    this.shiftR(p);

                    this.buffer()[p] = c;
                    this.writeBuffer();

                    // Dispatch input event to notify parent components (like DatePicker)
                    this.dispatchInputEvent();

                    next = this.seekNext(p);

                    if (isClient() && /android/i.test(getUserAgent())) {
                        const proxy = () => {
                            this.caret(next);
                        };
                        setTimeout(proxy, 0);
                    } else {
                        this.caret(next);
                    }

                    if (pos.begin <= (this.lastRequiredNonMaskPos() as number)) {
                        completed = this.isCompleted();
                    }
                }
            }
            e.preventDefault();
        }

        if (completed) {
            this.onCompleteEvent.emit();
        }
    }

    onInputChange(event: Event) {
        if (!this.pInputMask()) {
            return;
        }

        // Skip synthetic events dispatched by dispatchInputEvent() to avoid re-processing
        if (!event.isTrusted) {
            return;
        }

        if (this.androidChrome()) this.handleAndroidInput(event);
        else this.handleInputChange(event);
    }

    onPaste(event: Event) {
        if (!this.pInputMask()) {
            return;
        }

        this.handleInputChange(event);
    }

    // Helper methods
    caret(first?: number, last?: number): Caret | undefined {
        let range: any;
        let begin: number | null | undefined;
        let end: number | null | undefined;

        if (!this.inputElement.offsetParent || this.inputElement !== this.inputElement.ownerDocument.activeElement) {
            return;
        }

        if (typeof first == 'number') {
            begin = first;
            end = typeof last === 'number' ? last : begin;
            if (typeof this.inputElement.setSelectionRange === 'function') {
                this.inputElement.setSelectionRange(begin, end);
            } else if ((this.inputElement as any)['createTextRange']) {
                range = (this.inputElement as any)['createTextRange']();
                range.collapse(true);
                range.moveEnd('character', end);
                range.moveStart('character', begin);
                range.select();
            }
        } else {
            if (typeof this.inputElement.setSelectionRange === 'function') {
                begin = this.inputElement.selectionStart;
                end = this.inputElement.selectionEnd;
            } else if ((this.document as any)['selection'] && (this.document as any)['selection'].createRange) {
                range = (this.document as any)['selection'].createRange();
                begin = 0 - range.duplicate().moveStart('character', -100000);
                end = begin + range.text.length;
            }

            return { begin: begin as number, end: end as number };
        }
    }

    isCompleted(): boolean {
        for (let i = this.firstNonMaskPos() as number; i <= (this.lastRequiredNonMaskPos() as number); i++) {
            if (this.tests()[i] && (this.buffer() as string[])[i] === this.getPlaceholder(i)) {
                return false;
            }
        }
        return true;
    }

    getPlaceholder(i: number) {
        const slotCharValue = this.slotChar();
        if (i < slotCharValue.length) {
            return slotCharValue.charAt(i);
        }
        return slotCharValue.charAt(0);
    }

    seekNext(pos: number) {
        while (++pos < (this.len() as number) && !this.tests()[pos]);
        return pos;
    }

    seekPrev(pos: number) {
        while (--pos >= 0 && !this.tests()[pos]);
        return pos;
    }

    shiftL(begin: number, end: number) {
        let i, j;

        if (begin < 0) {
            return;
        }

        for (i = begin, j = this.seekNext(end); i < (this.len() as number); i++) {
            if (this.tests()[i]) {
                if (j < (this.len() as number) && this.tests()[i].test(this.buffer()[j])) {
                    this.buffer()[i] = this.buffer()[j];
                    this.buffer()[j] = this.getPlaceholder(j);
                } else {
                    break;
                }

                j = this.seekNext(j);
            }
        }
        this.writeBuffer();
        this.caret(Math.max(this.firstNonMaskPos() as number, begin));
    }

    shiftR(pos: number) {
        let i, c, j, t;

        for (i = pos, c = this.getPlaceholder(pos); i < (this.len() as number); i++) {
            if (this.tests()[i]) {
                j = this.seekNext(i);
                t = this.buffer()[i];
                this.buffer()[i] = c;
                if (j < (this.len() as number) && this.tests()[j].test(t)) {
                    c = t;
                } else {
                    break;
                }
            }
        }
    }

    handleAndroidInput(e: Event) {
        const curVal = this.inputElement.value;
        const pos = this.caret() as Caret;
        if (this.oldVal() && this.oldVal()!.length && this.oldVal()!.length > curVal.length) {
            // a deletion or backspace happened
            this.checkVal(true);
            while (pos.begin > 0 && !this.tests()[pos.begin - 1]) pos.begin--;
            if (pos.begin === 0) {
                while (pos.begin < (this.firstNonMaskPos() as number) && !this.tests()[pos.begin]) pos.begin++;
            }

            setTimeout(() => {
                this.caret(pos.begin, pos.begin);
                this.onUnmaskedChange.emit(this.getUnmaskedValue());
                if (this.isCompleted()) {
                    this.onCompleteEvent.emit();
                }
            }, 0);
        } else {
            this.checkVal(true);
            while (pos.begin < (this.len() as number) && !this.tests()[pos.begin]) pos.begin++;

            setTimeout(() => {
                this.caret(pos.begin, pos.begin);
                this.onUnmaskedChange.emit(this.getUnmaskedValue());
                if (this.isCompleted()) {
                    this.onCompleteEvent.emit();
                }
            }, 0);
        }
    }

    handleInputChange(event: Event) {
        if (this.inputElement.readOnly) {
            return;
        }

        setTimeout(() => {
            const pos = this.checkVal(true);
            this.caret(pos);
            this.onUnmaskedChange.emit(this.getUnmaskedValue());
            if (this.isCompleted()) {
                this.onCompleteEvent.emit();
            }
        }, 0);
    }

    clearBuffer(start: number, end: number) {
        if (!this.keepBuffer()) {
            let i;
            for (i = start; i < end && i < (this.len() as number); i++) {
                if (this.tests()[i]) {
                    this.buffer()[i] = this.getPlaceholder(i);
                }
            }
        }
    }

    writeBuffer() {
        if (this.buffer() && this.inputElement) {
            this.inputElement.value = this.buffer().join('');
        }
    }

    /**
     * Dispatches an input event on the host element.
     * This is needed to notify parent components of value changes
     * since programmatic value changes don't trigger native input events.
     */
    dispatchInputEvent() {
        const event = new Event('input', { bubbles: true, cancelable: true });
        this.inputElement.dispatchEvent(event);

        this.onUnmaskedChange.emit(this.getUnmaskedValue());
    }

    checkVal(allow?: boolean): number {
        // try to place characters where they belong
        const test = this.inputElement.value;
        let lastMatch = -1;
        let i;
        let c;
        let pos;

        for (i = 0, pos = 0; i < (this.len() as number); i++) {
            if (this.tests()[i]) {
                this.buffer()[i] = this.getPlaceholder(i);
                while (pos++ < test.length) {
                    c = test.charAt(pos - 1);
                    if (this.tests()[i].test(c)) {
                        if (!this.keepBuffer()) {
                            this.buffer()[i] = c;
                        }
                        lastMatch = i;
                        break;
                    }
                }
                if (pos > test.length) {
                    this.clearBuffer(i + 1, this.len() as number);
                    break;
                }
            } else {
                if (this.buffer()[i] === test.charAt(pos)) {
                    pos++;
                }
                if (i < (this.partialPosition() as number)) {
                    lastMatch = i;
                }
            }
        }
        if (allow) {
            this.writeBuffer();
        } else if (lastMatch + 1 < (this.partialPosition() as number)) {
            if (this.autoClear() || this.buffer().join('') === this.defaultBuffer()) {
                // Invalid value. Remove it and replace it with the
                // mask, which is the default behavior.
                if (this.inputElement.value) this.inputElement.value = '';
                this.clearBuffer(0, this.len() as number);
            } else {
                // Invalid value, but we opt to show the value to the
                // user and allow them to correct their mistake.
                this.writeBuffer();
            }
        } else {
            this.writeBuffer();
            this.inputElement.value = this.inputElement.value.substring(0, lastMatch + 1);
        }
        return (this.partialPosition() ? i : this.firstNonMaskPos()) as number;
    }

    getUnmaskedValue(): string {
        const unmaskedBuffer: string[] = [];
        for (let i = 0; i < this.buffer().length; i++) {
            const c = this.buffer()[i];
            if (this.tests()[i] && c != this.getPlaceholder(i)) {
                unmaskedBuffer.push(c);
            }
        }
        return unmaskedBuffer.join('');
    }
}

export const INPUTMASK_VALUE_ACCESSOR: any = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => InputMask),
    multi: true
};
/**
 * InputMask component is used to enter input in a certain format such as numeric, date, currency, email and phone.
 * @group Components
 */
@Component({
    selector: 'p-inputmask, p-inputMask, p-input-mask',
    imports: [CommonModule, InputText, AutoFocus, TimesIcon, SharedModule, BindModule],
    template: `
        <input
            #input
            pInputText
            [pt]="ptm('pcInputText', ptmParams())"
            [unstyled]="unstyled()"
            [attr.id]="inputId()"
            [attr.type]="type()"
            [attr.name]="name()"
            [invalid]="invalid()"
            [class]="styleClass()"
            [ngStyle]="style()"
            [attr.placeholder]="placeholder()"
            [attr.title]="title()"
            [pSize]="size()"
            [attr.size]="inputSize()"
            [attr.autocomplete]="autocomplete()"
            [attr.maxlength]="maxlength()"
            [attr.minlength]="minlength()"
            [attr.tabindex]="tabindex()"
            [attr.aria-label]="ariaLabel()"
            [attr.aria-labelledBy]="ariaLabelledBy()"
            [attr.aria-required]="ariaRequired()"
            [attr.required]="required() ? '' : undefined"
            [attr.readonly]="readonly() ? '' : undefined"
            [attr.disabled]="$disabled() ? '' : undefined"
            (focus)="onInputFocus($event)"
            (blur)="onInputBlur($event)"
            (keydown)="onInputKeydown($event)"
            (keypress)="onKeyPress($event)"
            [variant]="$variant()"
            [pAutoFocus]="autofocus()"
            (input)="onInputChange($event)"
            (paste)="handleInputChange($event)"
            [fluid]="hasFluid"
        />
        @if (value() != null && $filled() && showClear() && !$disabled()) {
            @if (!clearIconTemplate() && !_clearIconTemplate()) {
                <svg data-p-icon="times" [class]="cx('clearIcon')" [pBind]="ptm('clearIcon')" (click)="clear()" />
            }
            @if (clearIconTemplate() || _clearIconTemplate()) {
                <span [class]="cx('clearIcon')" [pBind]="ptm('clearIcon')" (click)="clear()">
                    <ng-template *ngTemplateOutlet="clearIconTemplate() || _clearIconTemplate()"></ng-template>
                </span>
            }
        }
    `,
    providers: [INPUTMASK_VALUE_ACCESSOR, InputMaskStyle, { provide: PARENT_INSTANCE, useExisting: InputMask }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    hostDirectives: [Bind],
    host: {
        '[class]': "cx('root')"
    }
})
export class InputMask extends BaseInput<InputMaskPassThrough> {
    componentName = 'InputMask';

    _componentStyle = inject(InputMaskStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    constructor() {
        super();

        afterEveryRender(() => {
            this.bindDirectiveInstance.setAttrs(this.ptms(['root', 'host']));
        });

        let maskInitialized = false;

        effect(() => {
            this.mask();

            untracked(() => {
                if (maskInitialized) {
                    this.initMask();
                    this.writeValue('');
                    this.onModelChange(this.value());
                }

                maskInitialized = true;
            });
        });
    }

    ptmParams = computed(() => ({ context: { filled: this.$variant() === 'filled' } }));

    /**
     * HTML5 input type.
     * @group Props
     */
    readonly type = input<string>('text');
    /**
     * Placeholder character in mask, default is underscore.
     * @group Props
     */
    readonly slotChar = input<string>('_');
    /**
     * Clears the incomplete value on blur.
     * @group Props
     */
    readonly autoClear = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * When enabled, a clear icon is displayed to clear the value.
     * @group Props
     */
    readonly showClear = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Inline style of the input field.
     * @group Props
     */
    readonly style = input<{ [klass: string]: any } | null | undefined>(undefined);
    /**
     * Identifier of the focus input to match a label defined for the component.
     * @group Props
     */
    readonly inputId = input<string | undefined>(undefined);
    /**
     * Style class of the input field.
     * @group Props
     */
    readonly styleClass = input<string | undefined>(undefined);
    /**
     * Advisory information to display on input.
     * @group Props
     */
    readonly placeholder = input<string | undefined>(undefined);
    /**
     * Specifies tab order of the element.
     * @group Props
     */
    readonly tabindex = input<string | undefined>(undefined);
    /**
     * Title text of the input text.
     * @group Props
     */
    readonly title = input<string | undefined>(undefined);
    /**
     * Used to define a string that labels the input element.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>(undefined);
    /**
     * Establishes relationships between the component and label(s) where its value should be one or more element IDs.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>(undefined);
    /**
     * Used to indicate that user input is required on an element before a form can be submitted.
     * @group Props
     */
    readonly ariaRequired = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * When present, it specifies that an input field is read-only.
     * @group Props
     */
    readonly readonly = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Defines if ngModel sets the raw unmasked value to bound value or the formatted mask value.
     * @group Props
     */
    readonly unmask = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Regex pattern for alpha characters
     * @group Props
     */
    readonly characterPattern = input<string>('[A-Za-z]');
    /**
     * When present, the input gets a focus automatically on load.
     * @group Props
     */
    readonly autofocus = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Used to define a string that autocomplete attribute the current element.
     * @group Props
     */
    readonly autocomplete = input<string | undefined>(undefined);
    /**
     * When present, it specifies that whether to clean buffer value from model.
     * @group Props
     */
    readonly keepBuffer = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Mask pattern.
     * @group Props
     */
    readonly mask = input<string | undefined | null>(undefined);
    /**
     * Callback to invoke when the mask is completed.
     * @group Emits
     */
    readonly onComplete = output<void>();
    /**
     * Callback to invoke when the component receives focus.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    readonly onFocus = output<Event>();
    /**
     * Callback to invoke when the component loses focus.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    readonly onBlur = output<Event>();
    /**
     * Callback to invoke on input.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    readonly onInput = output<Event>();
    /**
     * Callback to invoke on input key press.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    readonly onKeydown = output<Event>();
    /**
     * Callback to invoke when input field is cleared.
     * @group Emits
     */
    readonly onClear = output<void>();
    /**
     * Custom clear icon template.
     * @group Templates
     */
    readonly clearIconTemplate = contentChild<Nullable<TemplateRef<void>>>('clearicon', { descendants: false });

    readonly templates = contentChildren(PrimeTemplate);

    readonly inputViewChild = viewChild<Nullable<ElementRef>>('input');

    value = signal<Nullable<string>>(undefined);

    defs = signal<Nullable<{ [klass: string]: any }>>(undefined);

    tests = signal<RegExp[] | any>(undefined);

    partialPosition = signal<Nullable<number>>(undefined);

    firstNonMaskPos = signal<Nullable<number>>(undefined);

    lastRequiredNonMaskPos = signal<Nullable<number>>(undefined);

    len = signal<Nullable<number>>(undefined);

    oldVal = signal<Nullable<string>>(undefined);

    buffer = signal<string[] | any>(undefined);

    defaultBuffer = signal<Nullable<string>>(undefined);

    focusText = signal<Nullable<string>>(undefined);

    caretTimeoutId = signal<any>(undefined);

    androidChrome = signal<boolean>(true);

    focused = signal<Nullable<boolean>>(undefined);

    onInit() {
        if (isPlatformBrowser(this.platformId)) {
            let ua = navigator.userAgent;
            this.androidChrome.set(/chrome/i.test(ua) && /android/i.test(ua));
        }
        this.initMask();
    }

    _clearIconTemplate = computed<TemplateRef<void> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'clearicon')
                .at(-1)?.template
    );

    initMask() {
        const maskValue = this.mask();

        if (!maskValue) {
            return;
        }

        const tests: any[] = [];
        let partialPosition = maskValue.length;
        let len = maskValue.length;
        let firstNonMaskPos: Nullable<number> = null;
        let lastRequiredNonMaskPos = this.lastRequiredNonMaskPos();
        const defs = {
            '9': '[0-9]',
            a: this.characterPattern(),
            '*': `${this.characterPattern()}|[0-9]`
        };

        let maskTokens = maskValue.split('');
        for (let i = 0; i < maskTokens.length; i++) {
            let c = maskTokens[i];
            if (c == '?') {
                len--;
                partialPosition = i;
            } else if (defs[c]) {
                tests.push(new RegExp(defs[c]));
                if (firstNonMaskPos === null) {
                    firstNonMaskPos = tests.length - 1;
                }
                if (i < partialPosition) {
                    lastRequiredNonMaskPos = tests.length - 1;
                }
            } else {
                tests.push(null);
            }
        }

        this.tests.set(tests);
        this.partialPosition.set(partialPosition);
        this.len.set(len);
        this.firstNonMaskPos.set(firstNonMaskPos);
        this.lastRequiredNonMaskPos.set(lastRequiredNonMaskPos);
        this.defs.set(defs);

        const buffer: string[] = [];
        for (let i = 0; i < maskTokens.length; i++) {
            let c = maskTokens[i];
            if (c != '?') {
                if (defs[c]) buffer.push(this.getPlaceholder(i));
                else buffer.push(c);
            }
        }
        this.buffer.set(buffer);
        this.defaultBuffer.set(buffer.join(''));
    }

    caret(first?: number, last?: number): Caret | undefined {
        let range, begin, end;

        const inputViewChild = this.inputViewChild();
        if (!inputViewChild?.nativeElement.offsetParent || inputViewChild.nativeElement !== inputViewChild.nativeElement.ownerDocument.activeElement) {
            return;
        }

        if (typeof first == 'number') {
            begin = first;
            end = typeof last === 'number' ? last : begin;
            if (inputViewChild.nativeElement.setSelectionRange) {
                inputViewChild.nativeElement.setSelectionRange(begin, end);
            } else if (inputViewChild.nativeElement['createTextRange']) {
                range = inputViewChild.nativeElement['createTextRange']();
                range.collapse(true);
                range.moveEnd('character', end);
                range.moveStart('character', begin);
                range.select();
            }
        } else {
            if (inputViewChild.nativeElement.setSelectionRange) {
                begin = inputViewChild.nativeElement.selectionStart;
                end = inputViewChild.nativeElement.selectionEnd;
            } else if ((this.document as any['selection']) && (this.document as any)['selection'].createRange) {
                range = (this.document as any['selection']).createRange();
                begin = 0 - range.duplicate().moveStart('character', -100000);
                end = begin + range.text.length;
            }

            return { begin: begin, end: end };
        }
    }

    isCompleted(): boolean {
        let completed: boolean;
        for (let i = this.firstNonMaskPos() as number; i <= (this.lastRequiredNonMaskPos() as number); i++) {
            if (this.tests()[i] && (this.buffer() as string[])[i] === this.getPlaceholder(i)) {
                return false;
            }
        }

        return true;
    }

    getPlaceholder(i: number) {
        if (i < this.slotChar().length) {
            return this.slotChar().charAt(i);
        }
        return this.slotChar().charAt(0);
    }

    seekNext(pos: number) {
        while (++pos < (this.len() as number) && !this.tests()[pos]);
        return pos;
    }

    seekPrev(pos: number) {
        while (--pos >= 0 && !this.tests()[pos]);
        return pos;
    }

    shiftL(begin: number, end: number) {
        let i, j;

        if (begin < 0) {
            return;
        }

        for (i = begin, j = this.seekNext(end); i < (this.len() as number); i++) {
            if (this.tests()[i]) {
                if (j < (this.len() as number) && this.tests()[i].test(this.buffer()[j])) {
                    this.buffer()[i] = this.buffer()[j];
                    this.buffer()[j] = this.getPlaceholder(j);
                } else {
                    break;
                }

                j = this.seekNext(j);
            }
        }
        this.writeBuffer();
        this.caret(Math.max(this.firstNonMaskPos() as number, begin));
    }

    shiftR(pos: number) {
        let i, c, j, t;

        for (i = pos, c = this.getPlaceholder(pos); i < (this.len() as number); i++) {
            if (this.tests()[i]) {
                j = this.seekNext(i);
                t = this.buffer()[i];
                this.buffer()[i] = c;
                if (j < (this.len() as number) && this.tests()[j].test(t)) {
                    c = t;
                } else {
                    break;
                }
            }
        }
    }

    handleAndroidInput(e: Event) {
        var curVal = this.inputViewChild()?.nativeElement.value;
        var pos = this.caret() as Caret;
        if (this.oldVal() && this.oldVal()!.length && this.oldVal()!.length > curVal.length) {
            // a deletion or backspace happened
            this.checkVal(true);
            while (pos.begin > 0 && !this.tests()[pos.begin - 1]) pos.begin--;
            if (pos.begin === 0) {
                while (pos.begin < (this.firstNonMaskPos() as number) && !this.tests()[pos.begin]) pos.begin++;
            }

            setTimeout(() => {
                this.caret(pos.begin, pos.begin);
                this.updateModel(e);
                if (this.isCompleted()) {
                    this.onComplete.emit();
                }
            }, 0);
        } else {
            this.checkVal(true);
            while (pos.begin < (this.len() as number) && !this.tests()[pos.begin]) pos.begin++;

            setTimeout(() => {
                this.caret(pos.begin, pos.begin);
                this.updateModel(e);
                if (this.isCompleted()) {
                    this.onComplete.emit();
                }
            }, 0);
        }
    }

    onInputBlur(e: Event) {
        this.focused.set(false);
        this.onModelTouched();
        if (!this.keepBuffer()) {
            this.checkVal();
        }
        this.onBlur.emit(e);

        if (this.modelValue() != this.focusText() || this.modelValue() != this.value()) {
            this.updateModel(e);
            let event = this.document.createEvent('HTMLEvents');
            event.initEvent('change', true, false);
            this.inputViewChild()?.nativeElement.dispatchEvent(event);
        }
    }

    onInputKeydown(e: KeyboardEvent) {
        if (this.readonly()) {
            return;
        }

        let k = e.which || e.keyCode,
            pos,
            begin,
            end;
        let iPhone;
        if (isPlatformBrowser(this.platformId)) {
            iPhone = /iphone/i.test(getUserAgent());
        }
        const inputViewChild = this.inputViewChild();
        this.oldVal.set(inputViewChild?.nativeElement.value);

        this.onKeydown.emit(e);

        //backspace, delete, and escape get special treatment
        if (k === 8 || k === 46 || (iPhone && k === 127)) {
            pos = this.caret() as Caret;
            begin = pos.begin;
            end = pos.end;

            if (end - begin === 0) {
                begin = k !== 46 ? this.seekPrev(begin) : (end = this.seekNext(begin - 1));
                end = k === 46 ? this.seekNext(end) : end;
            }

            this.clearBuffer(begin, end);
            if (this.keepBuffer()) {
                this.shiftL(begin, end - 2);
            } else {
                this.shiftL(begin, end - 1);
            }
            this.updateModel(e);
            this.onInput.emit(e);

            e.preventDefault();
        } else if (k === 13) {
            // enter
            this.onInputBlur(e);
            this.updateModel(e);
        } else if (k === 27) {
            // escape
            (inputViewChild as ElementRef).nativeElement.value = this.focusText();
            this.caret(0, this.checkVal());
            this.updateModel(e);

            e.preventDefault();
        }
    }

    onKeyPress(e: KeyboardEvent) {
        if (this.readonly()) {
            return;
        }

        var k = e.which || e.keyCode,
            pos = this.caret() as Caret,
            p: number,
            c: string,
            next: number,
            completed!: boolean;

        if (e.ctrlKey || e.altKey || e.metaKey || k < 32 || (k > 34 && k < 41)) {
            //Ignore
            return;
        } else if (k && k !== 13) {
            if (pos.end - pos.begin !== 0) {
                this.clearBuffer(pos.begin, pos.end);
                this.shiftL(pos.begin, pos.end - 1);
            }

            p = this.seekNext(pos.begin - 1);
            if (p < (this.len() as number)) {
                c = String.fromCharCode(k);
                if (this.tests()[p].test(c)) {
                    this.shiftR(p);

                    this.buffer()[p] = c;
                    this.writeBuffer();
                    next = this.seekNext(p);

                    if (isClient() && /android/i.test(getUserAgent())) {
                        let proxy = () => {
                            this.caret(next);
                        };

                        setTimeout(proxy, 0);
                    } else {
                        this.caret(next);
                    }

                    if (pos.begin <= (this.lastRequiredNonMaskPos() as number)) {
                        completed = this.isCompleted();
                    }

                    this.onInput.emit(e);
                }
            }
            e.preventDefault();
        }

        this.updateModel(e);

        if (completed) {
            this.onComplete.emit();
        }
    }

    clearBuffer(start: number, end: number) {
        if (!this.keepBuffer()) {
            let i;
            for (i = start; i < end && i < (this.len() as number); i++) {
                if (this.tests()[i]) {
                    this.buffer()[i] = this.getPlaceholder(i);
                }
            }
        }
    }

    writeBuffer() {
        const inputViewChild = this.inputViewChild();
        if (this.buffer() && inputViewChild?.nativeElement) {
            (inputViewChild as ElementRef).nativeElement.value = this.buffer().join('');
        }
    }

    checkVal(allow?: boolean): number {
        //try to place characters where they belong
        const inputViewChild = this.inputViewChild();
        let test = inputViewChild?.nativeElement.value,
            lastMatch = -1,
            i,
            c,
            pos;

        for (i = 0, pos = 0; i < (this.len() as number); i++) {
            if (this.tests()[i]) {
                this.buffer()[i] = this.getPlaceholder(i);
                while (pos++ < test.length) {
                    c = test.charAt(pos - 1);
                    if (this.tests()[i].test(c)) {
                        if (!this.keepBuffer()) {
                            this.buffer()[i] = c;
                        }
                        lastMatch = i;
                        break;
                    }
                }
                if (pos > test.length) {
                    this.clearBuffer(i + 1, this.len() as number);
                    break;
                }
            } else {
                if (this.buffer()[i] === test.charAt(pos)) {
                    pos++;
                }
                if (i < (this.partialPosition() as number)) {
                    lastMatch = i;
                }
            }
        }
        if (allow) {
            this.writeBuffer();
        } else if (lastMatch + 1 < (this.partialPosition() as number)) {
            if (this.autoClear() || this.buffer().join('') === this.defaultBuffer()) {
                // Invalid value. Remove it and replace it with the
                // mask, which is the default behavior.
                if (inputViewChild?.nativeElement.value) inputViewChild.nativeElement.value = '';
                this.clearBuffer(0, this.len() as number);
            } else {
                // Invalid value, but we opt to show the value to the
                // user and allow them to correct their mistake.
                this.writeBuffer();
            }
        } else {
            this.writeBuffer();
            (inputViewChild as ElementRef).nativeElement.value = inputViewChild?.nativeElement.value.substring(0, lastMatch + 1);
        }
        return (this.partialPosition() ? i : this.firstNonMaskPos()) as number;
    }

    onInputFocus(event: Event) {
        if (this.readonly()) {
            return;
        }

        this.focused.set(true);

        clearTimeout(this.caretTimeoutId());
        let pos: number;

        const inputViewChild = this.inputViewChild();
        this.focusText.set(inputViewChild?.nativeElement.value);

        pos = this.keepBuffer() ? inputViewChild?.nativeElement.value.length : this.checkVal();

        this.caretTimeoutId.set(
            setTimeout(() => {
                const inputViewChildValue = this.inputViewChild();
                if (inputViewChildValue?.nativeElement !== inputViewChildValue?.nativeElement.ownerDocument.activeElement) {
                    return;
                }
                this.writeBuffer();
                if (pos == this.mask()?.replace('?', '').length) {
                    this.caret(0, pos);
                } else {
                    this.caret(pos);
                }
            }, 10)
        );

        this.onFocus.emit(event);
    }

    onInputChange(event: Event) {
        if (this.androidChrome()) this.handleAndroidInput(event);
        else this.handleInputChange(event);

        this.onInput.emit(event);
    }

    handleInputChange(event: Event) {
        if (this.readonly()) {
            return;
        }

        setTimeout(() => {
            var pos = this.checkVal(true);
            this.caret(pos);
            this.updateModel(event);
            if (this.isCompleted()) {
                this.onComplete.emit();
            }
        }, 0);
    }

    getUnmaskedValue() {
        let unmaskedBuffer: string[] = [];
        for (let i = 0; i < this.buffer().length; i++) {
            let c = this.buffer()[i];
            if (this.tests()[i] && c != this.getPlaceholder(i)) {
                unmaskedBuffer.push(c);
            }
        }

        return unmaskedBuffer.join('');
    }

    updateModel(e: Event) {
        const target = e.target as HTMLInputElement;
        if (!target) {
            return;
        }

        const updatedValue = this.unmask() ? this.getUnmaskedValue() : target.value;
        if (updatedValue !== null && updatedValue !== undefined) {
            this.value.set(updatedValue);
            this.writeModelValue(this.value());
            this.onModelChange(this.value());
        }
    }

    focus() {
        this.inputViewChild()?.nativeElement.focus();
    }

    clear() {
        (this.inputViewChild() as ElementRef).nativeElement.value = '';
        this.value.set(null);
        this.onModelChange(this.value());
        this.onClear.emit();
    }

    /**
     * @override
     *
     * @see {@link BaseEditableHolder.writeControlValue}
     * Writes the value to the control.
     */
    writeControlValue(value: any, setModelValue: (value: any) => void): void {
        this.value.set(value);
        setModelValue(this.value());

        const inputViewChild = this.inputViewChild();
        if (inputViewChild && inputViewChild.nativeElement) {
            if (this.value() == undefined || this.value() == null) inputViewChild.nativeElement.value = '';
            else inputViewChild.nativeElement.value = this.value();

            this.checkVal();
            this.focusText.set(inputViewChild.nativeElement.value);
        }
    }
}

@NgModule({
    imports: [InputMask, InputMaskDirective, SharedModule],
    exports: [InputMask, InputMaskDirective, SharedModule]
})
export class InputMaskModule {}
