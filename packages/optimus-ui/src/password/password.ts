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
    NgZone,
    numberAttribute,
    Pipe,
    PipeTransform,
    signal,
    TemplateRef,
    ViewEncapsulation,
    viewChild,
    contentChild,
    contentChildren,
    output
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { MotionOptions } from '@openng/optimus-ui-motion';
import { absolutePosition, addClass, hasClass, isTouchDevice, removeClass } from '@openng/optimus-ui-utils';
import { OverlayOptions, OverlayService, PrimeTemplate, SharedModule, TranslationKeys } from '@openng/optimus-ui/api';
import { AutoFocus } from '@openng/optimus-ui/autofocus';
import { PARENT_INSTANCE } from '@openng/optimus-ui/basecomponent';
import { BaseEditableHolder } from '@openng/optimus-ui/baseeditableholder';
import { BaseInput } from '@openng/optimus-ui/baseinput';
import { Bind, BindModule } from '@openng/optimus-ui/bind';
import { ConnectedOverlayScrollHandler, DomHandler } from '@openng/optimus-ui/dom';
import { Fluid } from '@openng/optimus-ui/fluid';
import { EyeIcon, EyeSlashIcon, TimesIcon } from '@openng/optimus-ui/icons';
import { InputText } from '@openng/optimus-ui/inputtext';
import { Overlay } from '@openng/optimus-ui/overlay';
import { Nullable, VoidListener } from '@openng/optimus-ui/ts-helpers';
import type { PasswordIconTemplateContext, PasswordPassThrough } from '@openng/optimus-ui/types/password';
import { PasswordStyle } from './style/passwordstyle';

type Meter = {
    strength: string;
    width: string;
};
/**
 * Password directive.
 * @group Components
 */
@Directive({
    selector: '[pPassword]',
    host: {
        '[class]': "cx('rootDirective')",
        '(input)': 'onInput($event)',
        '(focus)': 'onFocus()',
        '(blur)': 'onBlur()',
        '(keyup)': 'onKeyup($event)'
    },
    providers: [PasswordStyle, { provide: PARENT_INSTANCE, useExisting: PasswordDirective }],
    hostDirectives: [Bind]
})
export class PasswordDirective extends BaseEditableHolder {
    zone = inject(NgZone);

    bindDirectiveInstance = inject(Bind, { self: true });

    /**
     * Used to pass attributes to DOM elements inside the Password component.
     * @defaultValue undefined
     * @group Props
     */
    pPasswordPT = input<PasswordPassThrough | undefined>();
    /**
     * Indicates whether the component should be rendered without styles.
     * @defaultValue undefined
     * @group Props
     */
    pPasswordUnstyled = input<boolean | undefined>();

    /**
     * Text to prompt password entry. Defaults to Optimus I18N API configuration.
     * @group Props
     */
    readonly promptLabel = input<string>('Enter a password');
    /**
     * Text for a weak password. Defaults to PrOptimusimeNG I18N API configuration.
     * @group Props
     */
    readonly weakLabel = input<string>('Weak');
    /**
     * Text for a medium password. Defaults to Optimus I18N API configuration.
     * @group Props
     */
    readonly mediumLabel = input<string>('Medium');
    /**
     * Text for a strong password. Defaults to Optimus I18N API configuration.
     * @group Props
     */
    readonly strongLabel = input<string>('Strong');
    /**
     * Whether to show the strength indicator or not.
     * @group Props
     */
    readonly feedback = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Sets the visibility of the password field.
     * @defaultValue false
     * @type boolean
     * @group Props
     */
    readonly showPassword = input<boolean | undefined>(undefined);
    /**
     * Specifies the input variant of the component.
     * @defaultValue 'outlined'
     * @group Props
     */
    variant = input<'filled' | 'outlined' | undefined>();
    /**
     * Spans 100% width of the container when enabled.
     * @defaultValue false
     * @group Props
     */
    fluid = input(undefined, { transform: booleanAttribute });
    /**
     * Specifies the size of the component.
     * @defaultValue undefined
     * @group Props
     */
    size = input<'large' | 'small' | undefined>(undefined, { alias: 'pSize' });

    pcFluid: Fluid | null = inject(Fluid, { optional: true, host: true, skipSelf: true });

    $variant = computed(() => this.variant() || this.config.inputStyle() || this.config.inputVariant());

    get hasFluid() {
        return this.fluid() ?? !!this.pcFluid;
    }

    panel = signal<Nullable<HTMLDivElement>>(undefined);

    meter = signal<Nullable<HTMLDivElement>>(undefined);

    info = signal<Nullable<HTMLDivElement>>(undefined);

    content = signal<Nullable<HTMLDivElement>>(undefined);

    label = signal<Nullable<HTMLLabelElement>>(undefined);

    scrollHandler = signal<Nullable<ConnectedOverlayScrollHandler>>(undefined);

    documentResizeListener = signal<VoidListener>(undefined);

    _componentStyle = inject(PasswordStyle);

    constructor() {
        super();

        effect(() => {
            const pt = this.pPasswordPT();
            pt && this.directivePT.set(pt);
        });

        effect(() => {
            this.pPasswordUnstyled() && this.directiveUnstyled.set(this.pPasswordUnstyled());
        });

        // An unbound `showPassword` leaves the `type` of the input as it was written in the template.
        effect(() => {
            const show = this.showPassword();

            if (show !== undefined) {
                this.el.nativeElement.type = show ? 'text' : 'password';
            }
        });

        afterEveryRender(() => {
            this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
        });
    }

    onInput(e: Event) {
        this.writeModelValue(this.el.nativeElement.value);
    }

    createPanel() {
        if (isPlatformBrowser(this.platformId)) {
            const panel = this.renderer.createElement('div');
            this.renderer.addClass(panel, 'p-password-overlay');
            this.renderer.addClass(panel, 'p-component');

            const content = this.renderer.createElement('div');
            this.renderer.addClass(content, 'p-password-content');
            this.renderer.appendChild(panel, content);

            const meter = this.renderer.createElement('div');
            this.renderer.addClass(meter, 'p-password-meter');
            this.renderer.appendChild(content, meter);

            const label = this.renderer.createElement('div');
            this.renderer.addClass(label, 'p-password-meter-label');
            this.renderer.appendChild(meter, label);

            const info = this.renderer.createElement('div');
            this.renderer.addClass(info, 'p-password-meter-text');
            this.renderer.setProperty(info, 'textContent', this.promptLabel());
            this.renderer.appendChild(content, info);

            this.renderer.setStyle(panel, 'minWidth', `${this.el.nativeElement.offsetWidth}px`);
            this.renderer.appendChild(document.body, panel);
            this.panel.set(panel);
            this.content.set(content);
            this.meter.set(meter);
            this.label.set(label);
            this.info.set(info);
            this.updateMeter();
        }
    }

    showOverlay() {
        if (this.feedback()) {
            if (!this.panel()) {
                this.createPanel();
            }

            this.renderer.setStyle(this.panel(), 'zIndex', String(++DomHandler.zindex));
            this.renderer.setStyle(this.panel(), 'display', 'block');
            this.zone.runOutsideAngular(() => {
                setTimeout(() => {
                    addClass(this.panel()!, 'p-connected-overlay-visible');
                    this.bindScrollListener();
                    this.bindDocumentResizeListener();
                }, 1);
            });
            absolutePosition(this.panel()!, this.el.nativeElement);
        }
    }

    hideOverlay() {
        const panel = this.panel();

        if (this.feedback() && panel) {
            addClass(panel, 'p-connected-overlay-hidden');
            removeClass(panel, 'p-connected-overlay-visible');
            this.unbindScrollListener();
            this.unbindDocumentResizeListener();

            this.zone.runOutsideAngular(() => {
                setTimeout(() => {
                    this.onDestroy();
                }, 150);
            });
        }
    }

    onFocus() {
        this.showOverlay();
    }

    onBlur() {
        this.hideOverlay();
    }

    labelSignal = signal('');

    onKeyup(e: Event) {
        if (this.feedback()) {
            let value = (e.target as HTMLInputElement).value,
                label: string | null = null,
                meterPos: string | null = null;

            if (value.length === 0) {
                label = this.promptLabel();
                meterPos = '0px 0px';
            } else {
                var score = this.testStrength(value);

                if (score < 30) {
                    label = this.weakLabel();
                    meterPos = '0px -10px';
                } else if (score >= 30 && score < 80) {
                    label = this.mediumLabel();
                    meterPos = '0px -20px';
                } else if (score >= 80) {
                    label = this.strongLabel();
                    meterPos = '0px -30px';
                }

                this.labelSignal.set(label!);
                this.updateMeter();
            }

            const panel = this.panel();

            if (!panel || !hasClass(panel, 'p-connected-overlay-visible')) {
                this.showOverlay();
            }

            if (this.meter()) {
                this.renderer.setStyle(this.meter(), 'backgroundPosition', meterPos);
            }

            if (this.info()) {
                (this.info() as HTMLDivElement).textContent = label;
            }
        }
    }

    updateMeter() {
        if (this.labelSignal() && this.meter() && this.info()) {
            const label = this.labelSignal();
            const strengthClass = this.strengthClass(label.toLowerCase());
            const width = this.getWidth(label.toLowerCase());

            this.renderer.addClass(this.meter(), strengthClass);
            this.renderer.setStyle(this.meter(), 'width', width);
            (this.info() as HTMLDivElement).textContent = label;
        }
    }

    getWidth(label: string) {
        return label === 'weak' ? '33.33%' : label === 'medium' ? '66.66%' : label === 'strong' ? '100%' : '';
    }

    strengthClass(label) {
        return `p-password-meter${label ? `-${label}` : ''}`;
    }

    testStrength(str: string) {
        let grade: number = 0;
        let val: Nullable<RegExpMatchArray>;

        val = str.match('[0-9]');
        grade += this.normalize(val ? val.length : 1 / 4, 1) * 25;

        val = str.match('[a-zA-Z]');
        grade += this.normalize(val ? val.length : 1 / 2, 3) * 10;

        val = str.match('[!@#$%^&*?_~.,;=]');
        grade += this.normalize(val ? val.length : 1 / 6, 1) * 35;

        val = str.match('[A-Z]');
        grade += this.normalize(val ? val.length : 1 / 6, 1) * 30;

        grade *= str.length / 8;

        return grade > 100 ? 100 : grade;
    }

    normalize(x: number, y: number) {
        let diff = x - y;

        if (diff <= 0) return x / y;
        else return 1 + 0.5 * (x / (x + y / 4));
    }

    bindScrollListener() {
        if (!this.scrollHandler()) {
            this.scrollHandler.set(
                new ConnectedOverlayScrollHandler(this.el.nativeElement, () => {
                    if (hasClass(this.panel()!, 'p-connected-overlay-visible')) {
                        this.hideOverlay();
                    }
                })
            );
        }

        this.scrollHandler()?.bindScrollListener();
    }

    unbindScrollListener() {
        this.scrollHandler()?.unbindScrollListener();
    }

    bindDocumentResizeListener() {
        if (isPlatformBrowser(this.platformId)) {
            if (!this.documentResizeListener()) {
                const window = this.document.defaultView as Window;
                this.documentResizeListener.set(this.renderer.listen(window, 'resize', this.onWindowResize.bind(this)));
            }
        }
    }

    unbindDocumentResizeListener() {
        const documentResizeListener = this.documentResizeListener();

        if (documentResizeListener) {
            documentResizeListener();
            this.documentResizeListener.set(null);
        }
    }

    onWindowResize() {
        if (!isTouchDevice()) {
            this.hideOverlay();
        }
    }

    onDestroy() {
        if (this.panel()) {
            const scrollHandler = this.scrollHandler();

            if (scrollHandler) {
                scrollHandler.destroy();
                this.scrollHandler.set(null);
            }

            this.unbindDocumentResizeListener();

            this.renderer.removeChild(this.document.body, this.panel());
            this.panel.set(null);
            this.meter.set(null);
            this.info.set(null);
        }
    }
}

type Mapper<T, G> = (item: T, ...args: any[]) => G;

@Pipe({
    name: 'mapper',
    pure: true
})
export class MapperPipe implements PipeTransform {
    public transform<T, G>(value: T, mapper: Mapper<T, G>, ...args: unknown[]): G {
        return mapper(value, ...args);
    }
}

export const Password_VALUE_ACCESSOR: any = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => Password),
    multi: true
};
/**
 * Password displays strength indicator for password fields.
 * @group Components
 */
@Component({
    selector: 'p-password',
    imports: [CommonModule, InputText, AutoFocus, TimesIcon, EyeSlashIcon, EyeIcon, Overlay, SharedModule, BindModule],
    template: `
        <input
            #input
            [attr.label]="label()"
            [attr.aria-label]="ariaLabel()"
            [attr.aria-labelledBy]="ariaLabelledBy()"
            [attr.id]="inputId()"
            [attr.tabindex]="tabindex()"
            pInputText
            [pSize]="size()"
            [ngStyle]="inputStyle()"
            [class]="cn(cx('pcInputText'), inputStyleClass())"
            [attr.type]="unmasked() ? 'text' : 'password'"
            [attr.placeholder]="placeholder()"
            [attr.autocomplete]="autocomplete()"
            [value]="value()"
            [variant]="$variant()"
            [attr.name]="name()"
            [attr.maxlength]="maxlength() || maxLength()"
            [attr.minlength]="minlength()"
            [attr.required]="required() ? '' : undefined"
            [attr.disabled]="$disabled() ? '' : undefined"
            [invalid]="invalid()"
            (input)="onInput($event)"
            (focus)="onInputFocus($event)"
            (blur)="onInputBlur($event)"
            (keyup)="onKeyUp($event)"
            [pAutoFocus]="autofocus()"
            [pt]="ptm('pcInputText')"
            [unstyled]="unstyled()"
        />
        @if (showClear() && value() != null) {
            @if (!clearIconTemplate() && !_clearIconTemplate()) {
                <svg data-p-icon="times" [class]="cx('clearIcon')" (click)="clear()" [pBind]="ptm('clearIcon')" />
            }
            <span (click)="clear()" [class]="cx('clearIcon')" [pBind]="ptm('clearIcon')">
                <ng-template *ngTemplateOutlet="clearIconTemplate() || _clearIconTemplate()"></ng-template>
            </span>
        }

        @if (toggleMask()) {
            @if (unmasked()) {
                @if (!hideIconTemplate() && !_hideIconTemplate()) {
                    <svg data-p-icon="eyeslash" [class]="cx('maskIcon')" [pBind]="ptm('maskIcon')" (click)="onMaskToggle()" />
                }
                @if (hideIconTemplate() || _hideIconTemplate()) {
                    <span (click)="onMaskToggle()" [pBind]="ptm('maskIcon')">
                        <ng-template *ngTemplateOutlet="hideIconTemplate() || _hideIconTemplate(); context: { class: cx('maskIcon') }"></ng-template>
                    </span>
                }
            }
            @if (!unmasked()) {
                @if (!showIconTemplate() && !_showIconTemplate()) {
                    <svg data-p-icon="eye" [class]="cx('unmaskIcon')" [pBind]="ptm('unmaskIcon')" (click)="onMaskToggle()" />
                }
                @if (showIconTemplate() || _showIconTemplate()) {
                    <span (click)="onMaskToggle()" [pBind]="ptm('unmaskIcon')">
                        <ng-template *ngTemplateOutlet="showIconTemplate() || _showIconTemplate(); context: { class: cx('unmaskIcon') }"></ng-template>
                    </span>
                }
            }
        }

        <p-overlay #overlay [hostAttrSelector]="$attrSelector" [(visible)]="overlayVisible" [options]="overlayOptions()" [target]="'@parent'" [appendTo]="$appendTo()" [unstyled]="unstyled()" [pt]="ptm('pcOverlay')" [motionOptions]="motionOptions()">
            <ng-template #content>
                <div [class]="cx('overlay')" [style]="sx('overlay')" (click)="onOverlayClick($event)" [pBind]="ptm('overlay')" [attr.data-p]="overlayDataP">
                    <ng-container *ngTemplateOutlet="headerTemplate() || _headerTemplate()"></ng-container>
                    @if (contentTemplate() || _contentTemplate()) {
                        <ng-container *ngTemplateOutlet="contentTemplate() || _contentTemplate()"></ng-container>
                    } @else {
                        <div [class]="cx('content')" [pBind]="ptm('content')">
                            <div [class]="cx('meter')" [pBind]="ptm('meter')">
                                <div [class]="cx('meterLabel')" [ngStyle]="{ width: meter() ? meter().width : '' }" [pBind]="ptm('meterLabel')" [attr.data-p]="meterDataP"></div>
                            </div>
                            <div [class]="cx('meterText')" [pBind]="ptm('meterText')">{{ infoText() }}</div>
                        </div>
                    }
                    <ng-container *ngTemplateOutlet="footerTemplate() || _footerTemplate()"></ng-container>
                </div>
            </ng-template>
        </p-overlay>
    `,
    providers: [Password_VALUE_ACCESSOR, PasswordStyle, { provide: PARENT_INSTANCE, useExisting: Password }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[style]': "sx('root')",
        '[attr.data-p]': 'containerDataP'
    },
    hostDirectives: [Bind]
})
export class Password extends BaseInput<PasswordPassThrough> {
    componentName = 'Password';

    bindDirectiveInstance = inject(Bind, { self: true });

    /**
     * Defines a string that labels the input for accessibility.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>(undefined);
    /**
     * Specifies one or more IDs in the DOM that labels the input field.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>(undefined);
    /**
     * Label of the input for accessibility.
     * @group Props
     */
    readonly label = input<string | undefined>(undefined);
    /**
     * Text to prompt password entry. Defaults to Optimus I18N API configuration.
     * @group Props
     */
    readonly promptLabel = input<string | undefined>(undefined);
    /**
     * Regex value for medium regex.
     * @group Props
     */
    readonly mediumRegex = input<string>('^(((?=.*[a-z])(?=.*[A-Z]))|((?=.*[a-z])(?=.*[0-9]))|((?=.*[A-Z])(?=.*[0-9])))(?=.{6,})');
    /**
     * Regex value for strong regex.
     * @group Props
     */
    readonly strongRegex = input<string>('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.{8,})');
    /**
     * Text for a weak password. Defaults to Optimus I18N API configuration.
     * @group Props
     */
    readonly weakLabel = input<string | undefined>(undefined);
    /**
     * Text for a medium password. Defaults to Optimus I18N API configuration.
     * @group Props
     */
    readonly mediumLabel = input<string | undefined>(undefined);
    /**
     * specifies the maximum number of characters allowed in the input element.
     * @deprecated since v20.0.0, use maxlength instead.
     * @group Props
     */
    readonly maxLength = input<number | undefined, unknown>(undefined, { transform: numberAttribute });
    /**
     * Text for a strong password. Defaults to Optimus I18N API configuration.
     * @group Props
     */
    readonly strongLabel = input<string | undefined>(undefined);
    /**
     * Identifier of the accessible input element.
     * @group Props
     */
    readonly inputId = input<string | undefined>(undefined);
    /**
     * Whether to show the strength indicator or not.
     * @group Props
     */
    readonly feedback = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether to show an icon to display the password as plain text.
     * @group Props
     */
    readonly toggleMask = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Style class of the input field.
     * @group Props
     */
    readonly inputStyleClass = input<string | undefined>(undefined);
    /**
     * Inline style of the input field.
     * @group Props
     */
    readonly inputStyle = input<{ [klass: string]: any } | null | undefined>(undefined);
    /**
     * Specify automated assistance in filling out password by browser.
     * @group Props
     */
    readonly autocomplete = input<string | undefined>(undefined);
    /**
     * Advisory information to display on input.
     * @group Props
     */
    readonly placeholder = input<string | undefined>(undefined);
    /**
     * When enabled, a clear icon is displayed to clear the value.
     * @group Props
     */
    readonly showClear = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * When present, it specifies that the component should automatically get focus on load.
     * @group Props
     */
    readonly autofocus = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Index of the element in tabbing order.
     * @group Props
     */
    readonly tabindex = input<number | undefined, unknown>(undefined, { transform: numberAttribute });
    /**
     * Target element to attach the overlay, valid values are "body" or a local ng-template variable of another element (note: use binding with brackets for template variables, e.g. [appendTo]="mydiv" for a div element having #mydiv as variable name).
     * @defaultValue 'self'
     * @group Props
     */
    appendTo = input<HTMLElement | ElementRef | TemplateRef<any> | 'self' | 'body' | null | undefined | any>('self');
    /**
     * The motion options.
     * @group Props
     */
    motionOptions = input<MotionOptions | undefined>(undefined);
    /**
     * Whether to use overlay API feature. The properties of overlay API can be used like an object in it.
     * @group Props
     */
    readonly overlayOptions = input<OverlayOptions | undefined>(undefined);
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
     * Callback to invoke when clear button is clicked.
     * @group Emits
     */
    readonly onClear = output<any>();

    readonly input = viewChild.required<ElementRef>('input');

    /**
     * Custom template of content.
     * @group Templates
     */
    readonly contentTemplate = contentChild<Nullable<TemplateRef<void>>>('content', { descendants: false });

    /**
     * Custom template of footer.
     * @group Templates
     */
    readonly footerTemplate = contentChild<Nullable<TemplateRef<void>>>('footer', { descendants: false });

    /**
     * Custom template of header.
     * @group Templates
     */
    readonly headerTemplate = contentChild<Nullable<TemplateRef<void>>>('header', { descendants: false });

    /**
     * Custom template of clear icon.
     * @group Templates
     */
    readonly clearIconTemplate = contentChild<Nullable<TemplateRef<void>>>('clearicon', { descendants: false });

    /**
     * Custom template of hide icon.
     * @param {PasswordIconTemplateContext} context - icon context.
     * @see {@link PasswordIconTemplateContext}
     * @group Templates
     */
    readonly hideIconTemplate = contentChild<Nullable<TemplateRef<PasswordIconTemplateContext>>>('hideicon', { descendants: false });

    /**
     * Custom template of show icon.
     * @param {PasswordIconTemplateContext} context - icon context.
     * @see {@link PasswordIconTemplateContext}
     * @group Templates
     */
    readonly showIconTemplate = contentChild<Nullable<TemplateRef<PasswordIconTemplateContext>>>('showicon', { descendants: false });

    readonly templates = contentChildren(PrimeTemplate);

    $appendTo = computed(() => this.appendTo() || this.config.overlayAppendTo());

    // any `pTemplate` that is not one of the other named types is the content template
    _contentTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate((type) => !['clearicon', 'footer', 'header', 'hideicon', 'showicon'].includes(type)));

    _footerTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate((type) => type === 'footer'));

    _headerTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate((type) => type === 'header'));

    _clearIconTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate((type) => type === 'clearicon'));

    _hideIconTemplate = computed<TemplateRef<PasswordIconTemplateContext> | undefined>(() => this.findTemplate((type) => type === 'hideicon'));

    _showIconTemplate = computed<TemplateRef<PasswordIconTemplateContext> | undefined>(() => this.findTemplate((type) => type === 'showicon'));

    overlayVisible = signal<boolean>(false);

    meter = signal<Nullable<Meter>>(undefined);

    infoText = signal<Nullable<string>>(undefined);

    focused = signal<boolean>(false);

    unmasked = signal<boolean>(false);

    mediumCheckRegExp = signal<RegExp>(undefined as any);

    strongCheckRegExp = signal<RegExp>(undefined as any);

    value = signal<Nullable<string>>(null);

    _componentStyle = inject(PasswordStyle);

    overlayService = inject(OverlayService);

    constructor() {
        super();

        this.config.translationObserver.pipe(takeUntilDestroyed()).subscribe(() => {
            this.updateUI(this.value() || '');
        });

        afterEveryRender(() => {
            this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
        });
    }

    onInit() {
        this.infoText.set(this.promptText());
        // built once from the inputs, as before: a later change of `mediumRegex` or `strongRegex` is not picked up
        this.mediumCheckRegExp.set(new RegExp(this.mediumRegex()));
        this.strongCheckRegExp.set(new RegExp(this.strongRegex()));
    }

    private findTemplate(matches: (type: string) => boolean): TemplateRef<any> | undefined {
        return this.templates()
            .filter((item) => matches(item.getType()))
            .at(-1)?.template;
    }

    onInput(event: Event) {
        this.value.set((event.target as HTMLInputElement).value);
        this.onModelChange(this.value());
    }

    onInputFocus(event: Event) {
        this.focused.set(true);
        if (this.feedback()) {
            this.overlayVisible.set(true);
        }

        this.onFocus.emit(event);
    }

    onInputBlur(event: Event) {
        this.focused.set(false);
        if (this.feedback()) {
            this.overlayVisible.set(false);
        }

        this.onModelTouched();
        this.onBlur.emit(event);
    }

    onKeyUp(event: KeyboardEvent) {
        if (this.feedback()) {
            let value = (event.target as HTMLInputElement).value;
            this.updateUI(value);

            if (event.code === 'Escape') {
                this.overlayVisible() && this.overlayVisible.set(false);

                return;
            }

            if (!this.overlayVisible()) {
                this.overlayVisible.set(true);
            }
        }
    }

    updateUI(value: string) {
        let label = null;
        let meter: { strength: string; width: string } | null = null;

        switch (this.testStrength(value)) {
            case 1:
                label = this.weakText();
                meter = {
                    strength: 'weak',
                    width: '33.33%'
                };
                break;

            case 2:
                label = this.mediumText();
                meter = {
                    strength: 'medium',
                    width: '66.66%'
                };
                break;

            case 3:
                label = this.strongText();
                meter = {
                    strength: 'strong',
                    width: '100%'
                };
                break;

            default:
                label = this.promptText();
                meter = null;
                break;
        }

        this.meter.set(meter);
        this.infoText.set(label);
    }

    onMaskToggle() {
        this.unmasked.update((unmasked) => !unmasked);
    }

    onOverlayClick(event: Event) {
        this.overlayService.add({
            originalEvent: event,
            target: this.el.nativeElement
        });
    }

    testStrength(str: string) {
        let level = 0;

        if (this.strongCheckRegExp()?.test(str)) level = 3;
        else if (this.mediumCheckRegExp()?.test(str)) level = 2;
        else if (str.length) level = 1;

        return level;
    }

    promptText() {
        return this.promptLabel() || this.getTranslation(TranslationKeys.PASSWORD_PROMPT);
    }

    weakText() {
        return this.weakLabel() || this.getTranslation(TranslationKeys.WEAK);
    }

    mediumText() {
        return this.mediumLabel() || this.getTranslation(TranslationKeys.MEDIUM);
    }

    strongText() {
        return this.strongLabel() || this.getTranslation(TranslationKeys.STRONG);
    }

    inputType(unmasked: boolean) {
        return unmasked ? 'text' : 'password';
    }

    getTranslation(option: string) {
        return this.config.getTranslation(option);
    }

    clear() {
        this.value.set(null);
        this.onModelChange(this.value());
        // The clear icon is not part of the input, so no blur follows this interaction.
        // Under updateOn: 'blur' onModelChange only stages the value, so mark the control
        // as touched to commit it - otherwise the control keeps the previous password.
        this.onModelTouched();
        this.writeValue(this.value());
        this.onClear.emit(undefined);
    }

    /**
     * @override
     *
     * @see {@link BaseEditableHolder.writeControlValue}
     * Writes the value to the control.
     */
    writeControlValue(value: any, setModelValue: (value: any) => void): void {
        if (value === undefined) this.value.set(null);
        else this.value.set(value);

        if (this.feedback()) this.updateUI(this.value() || '');
        setModelValue(this.value());
        this.cd.markForCheck();
    }

    get containerDataP() {
        return this.cn({
            fluid: this.hasFluid
        });
    }

    get meterDataP() {
        return this.cn({
            [this.meter()?.strength as string]: this.meter()?.strength
        });
    }

    get overlayDataP() {
        return this.cn({
            ['overlay-' + this.$appendTo()]: 'overlay-' + this.$appendTo()
        });
    }
}

@NgModule({
    imports: [Password, PasswordDirective, SharedModule, BindModule],
    exports: [PasswordDirective, Password, SharedModule, BindModule]
})
export class PasswordModule {}
