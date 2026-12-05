import { CommonModule } from '@angular/common';
import {
    afterEveryRender,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    ElementRef,
    inject,
    input,
    linkedSignal,
    NgModule,
    NgZone,
    numberAttribute,
    signal,
    TemplateRef,
    untracked,
    ViewEncapsulation,
    contentChild,
    contentChildren,
    output
} from '@angular/core';
import { findSingle, setAttribute, uuid } from '@openng/optimus-ui-utils';
import { Confirmation, ConfirmationService, ConfirmEventType, PrimeTemplate, SharedModule, TranslationKeys } from '@openng/optimus-ui/api';
import { BaseComponent, PARENT_INSTANCE } from '@openng/optimus-ui/basecomponent';
import { Bind } from '@openng/optimus-ui/bind';
import { Button } from '@openng/optimus-ui/button';
import { Dialog } from '@openng/optimus-ui/dialog';
import { Nullable } from '@openng/optimus-ui/ts-helpers';
import { ConfirmDialogHeadlessTemplateContext, ConfirmDialogMessageTemplateContext, ConfirmDialogPassThrough } from '@openng/optimus-ui/types/confirmdialog';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';
import { ConfirmDialogStyle } from './style/confirmdialogstyle';

/**
 * ConfirmDialog uses a Dialog UI that is integrated with the Confirmation API.
 * @group Components
 */
@Component({
    selector: 'p-confirmDialog, p-confirmdialog, p-confirm-dialog',
    imports: [CommonModule, Button, Dialog, SharedModule, Bind],
    template: `
        <p-dialog
            [pt]="pt"
            #dialog
            [visible]="_visible()"
            (visibleChange)="onVisibleChange($event)"
            [role]="'alertdialog'"
            [closable]="option('closable')"
            [styleClass]="cn(cx('root'), styleClass())"
            [modal]="option('modal')"
            [header]="option('header')"
            [closeOnEscape]="option('closeOnEscape')"
            [blockScroll]="option('blockScroll')"
            [appendTo]="$appendTo()"
            [position]="option('position')"
            [style]="style()"
            [dismissableMask]="option('dismissableMask')"
            [draggable]="draggable()"
            [baseZIndex]="baseZIndex()"
            [autoZIndex]="autoZIndex()"
            [maskStyleClass]="cn(cx('mask'), maskStyleClass())"
            [unstyled]="unstyled()"
            (onHide)="onDialogHide()"
        >
            @if (headlessTemplate() || _headlessTemplate()) {
                <ng-template #headless>
                    <ng-container
                        *ngTemplateOutlet="
                            headlessTemplate() || _headlessTemplate();
                            context: {
                                $implicit: confirmation(),
                                onAccept: onAccept.bind(this),
                                onReject: onReject.bind(this)
                            }
                        "
                    ></ng-container>
                </ng-template>
            } @else {
                @if (headerTemplate() || _headerTemplate()) {
                    <ng-template #header>
                        <ng-container *ngTemplateOutlet="headerTemplate() || _headerTemplate()"></ng-container>
                    </ng-template>
                }

                <ng-template #content>
                    @if (iconTemplate() || _iconTemplate()) {
                        <ng-template *ngTemplateOutlet="iconTemplate() || _iconTemplate()"></ng-template>
                    } @else if (!iconTemplate() && !_iconTemplate() && !_messageTemplate() && !messageTemplate()) {
                        <i [ngClass]="cx('icon')" [class]="option('icon')" [pBind]="ptm('icon')" *ngIf="option('icon')"></i>
                    }
                    @if (messageTemplate() || _messageTemplate()) {
                        <ng-template *ngTemplateOutlet="messageTemplate() || _messageTemplate(); context: { $implicit: confirmation() }"></ng-template>
                    } @else {
                        <span [class]="cx('message')" [pBind]="ptm('message')" [innerHTML]="option('message')"> </span>
                    }
                </ng-template>
            }
            <ng-template #footer>
                @if (footerTemplate() || _footerTemplate()) {
                    <ng-content select="p-footer"></ng-content>
                    <ng-container *ngTemplateOutlet="footerTemplate() || _footerTemplate()"></ng-container>
                }
                @if (!footerTemplate() && !_footerTemplate()) {
                    <p-button
                        [pt]="ptm('pcRejectButton')"
                        *ngIf="option('rejectVisible')"
                        [label]="rejectButtonLabel"
                        (onClick)="onReject()"
                        [styleClass]="getButtonStyleClass('pcRejectButton', 'rejectButtonStyleClass')"
                        [ariaLabel]="option('rejectButtonProps', 'ariaLabel')"
                        [buttonProps]="getRejectButtonProps()"
                        [unstyled]="unstyled()"
                    >
                        <ng-template #icon>
                            @if (option('rejectIcon') && !rejectIconTemplate() && !_rejectIconTemplate()) {
                                <i *ngIf="option('rejectIcon')" [class]="option('rejectIcon')" [pBind]="ptm('pcRejectButton')['icon']"></i>
                            }
                            <ng-template *ngTemplateOutlet="rejectIconTemplate() || _rejectIconTemplate()"></ng-template>
                        </ng-template>
                    </p-button>
                    <p-button
                        [pt]="ptm('pcAcceptButton')"
                        [label]="acceptButtonLabel"
                        (onClick)="onAccept()"
                        [styleClass]="getButtonStyleClass('pcAcceptButton', 'acceptButtonStyleClass')"
                        *ngIf="option('acceptVisible')"
                        [ariaLabel]="option('acceptButtonProps', 'ariaLabel')"
                        [buttonProps]="getAcceptButtonProps()"
                        [unstyled]="unstyled()"
                    >
                        <ng-template #icon>
                            @if (option('acceptIcon') && !_acceptIconTemplate() && !acceptIconTemplate()) {
                                <i *ngIf="option('acceptIcon')" [class]="option('acceptIcon')" [pBind]="ptm('pcAcceptButton')['icon']"></i>
                            }
                            <ng-template *ngTemplateOutlet="acceptIconTemplate() || _acceptIconTemplate()"></ng-template>
                        </ng-template>
                    </p-button>
                }
            </ng-template>
        </p-dialog>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [ConfirmDialogStyle, { provide: PARENT_INSTANCE, useExisting: ConfirmDialog }],
    hostDirectives: [Bind]
})
export class ConfirmDialog extends BaseComponent<ConfirmDialogPassThrough> {
    private confirmationService = inject(ConfirmationService);
    zone = inject(NgZone);

    componentName = 'ConfirmDialog';

    bindDirectiveInstance = inject(Bind, { self: true });

    /**
     * Title text of the dialog.
     * @group Props
     */
    readonly header = input<string | undefined>(undefined);
    /**
     * Icon to display next to message.
     * @group Props
     */
    readonly icon = input<string | undefined>(undefined);
    /**
     * Message of the confirmation.
     * @group Props
     */
    readonly message = input<string | undefined>(undefined);
    /**
     * Inline style of the element.
     * @group Props
     */
    readonly style = input<{ [klass: string]: any } | null | undefined>(undefined);
    /**
     * Class of the element.
     * @group Props
     */
    readonly styleClass = input<string | undefined>(undefined);
    /**
     * Specify the CSS class(es) for styling the mask element
     * @group Props
     */
    readonly maskStyleClass = input<string | undefined>(undefined);
    /**
     * Icon of the accept button.
     * @group Props
     */
    readonly acceptIcon = input<string | undefined>(undefined);
    /**
     * Label of the accept button.
     * @group Props
     */
    readonly acceptLabel = input<string | undefined>(undefined);
    /**
     * Defines a string that labels the close button for accessibility.
     * @group Props
     */
    readonly closeAriaLabel = input<string | undefined>(undefined);
    /**
     * Defines a string that labels the accept button for accessibility.
     * @group Props
     */
    readonly acceptAriaLabel = input<string | undefined>(undefined);
    /**
     * Visibility of the accept button.
     * @group Props
     */
    readonly acceptVisible = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Icon of the reject button.
     * @group Props
     */
    readonly rejectIcon = input<string | undefined>(undefined);
    /**
     * Label of the reject button.
     * @group Props
     */
    readonly rejectLabel = input<string | undefined>(undefined);
    /**
     * Defines a string that labels the reject button for accessibility.
     * @group Props
     */
    readonly rejectAriaLabel = input<string | undefined>(undefined);
    /**
     * Visibility of the reject button.
     * @group Props
     */
    readonly rejectVisible = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Style class of the accept button.
     * @group Props
     */
    readonly acceptButtonStyleClass = input<string | undefined>(undefined);
    /**
     * Style class of the reject button.
     * @group Props
     */
    readonly rejectButtonStyleClass = input<string | undefined>(undefined);
    /**
     * Specifies if pressing escape key should hide the dialog.
     * @group Props
     */
    readonly closeOnEscape = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Specifies if clicking the modal background should hide the dialog.
     * @group Props
     */
    readonly dismissableMask = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Determines whether scrolling behavior should be blocked within the component.
     * @group Props
     */
    readonly blockScroll = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * When enabled dialog is displayed in RTL direction.
     * @group Props
     */
    readonly rtl = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Adds a close icon to the header to hide the dialog.
     * @group Props
     */
    readonly closable = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Target element to attach the overlay, valid values are "body" or a local ng-template variable of another element (note: use binding with brackets for template variables, e.g. [appendTo]="mydiv" for a div element having #mydiv as variable name).
     * @defaultValue 'body'
     * @group Props
     */
    appendTo = input<HTMLElement | ElementRef | TemplateRef<any> | 'self' | 'body' | null | undefined | any>('body');
    /**
     * Optional key to match the key of confirm object, necessary to use when component tree has multiple confirm dialogs.
     * @group Props
     */
    readonly key = input<string | undefined>(undefined);
    /**
     * Whether to automatically manage layering.
     * @group Props
     */
    readonly autoZIndex = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Base zIndex value to use in layering.
     * @group Props
     */
    readonly baseZIndex = input<number, unknown>(0, { transform: numberAttribute });
    /**
     * Transition options of the animation.
     * @group Props
     */
    readonly transitionOptions = input<string>('150ms cubic-bezier(0, 0, 0.2, 1)');
    /**
     * When enabled, can only focus on elements inside the confirm dialog.
     * @group Props
     */
    readonly focusTrap = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Element to receive the focus when the dialog gets visible.
     * @group Props
     */
    readonly defaultFocus = input<'accept' | 'reject' | 'close' | 'none'>('accept');
    /**
     * Object literal to define widths per screen size.
     * @group Props
     */
    readonly breakpoints = input<any>(undefined);
    /**
     * Defines if background should be blocked when dialog is displayed.
     * @group Props
     */
    readonly modal = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Current visible state as a boolean.
     * @group Props
     */
    readonly visible = input<any>(undefined);
    /**
     *  Allows getting the position of the component.
     * @group Props
     */
    readonly position = input<'center' | 'top' | 'bottom' | 'left' | 'right' | 'topleft' | 'topright' | 'bottomleft' | 'bottomright'>('center');
    /**
     * Enables dragging to change the position using header.
     * @group Props
     */
    readonly draggable = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Callback to invoke when dialog is hidden.
     * @param {ConfirmEventType} enum - Custom confirm event.
     * @group Emits
     */
    readonly onHide = output<ConfirmEventType | undefined>();

    _componentStyle = inject(ConfirmDialogStyle);

    /**
     * Custom header template.
     * @group Templates
     */
    readonly headerTemplate = contentChild<Nullable<TemplateRef<void>>>('header', { descendants: false });

    /**
     * Custom footer template.
     * @group Templates
     */
    readonly footerTemplate = contentChild<Nullable<TemplateRef<void>>>('footer', { descendants: false });

    /**
     * Custom reject icon template.
     * @group Templates
     */
    readonly rejectIconTemplate = contentChild<Nullable<TemplateRef<void>>>('rejecticon', { descendants: false });

    /**
     * Custom accept icon template.
     * @group Templates
     */
    readonly acceptIconTemplate = contentChild<Nullable<TemplateRef<void>>>('accepticon', { descendants: false });

    /**
     * Custom message template.
     * @group Templates
     */
    readonly messageTemplate = contentChild<Nullable<TemplateRef<ConfirmDialogMessageTemplateContext>>>('message', { descendants: false });

    /**
     * Custom icon template.
     * @group Templates
     */
    readonly iconTemplate = contentChild<Nullable<TemplateRef<void>>>('icon', { descendants: false });

    /**
     * Custom headless template.
     * @group Templates
     */
    readonly headlessTemplate = contentChild<Nullable<TemplateRef<ConfirmDialogHeadlessTemplateContext>>>('headless', { descendants: false });

    readonly templates = contentChildren(PrimeTemplate);

    $appendTo = computed(() => this.appendTo() || this.config.overlayAppendTo());

    _headerTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate((type) => type === 'header'));

    _footerTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate((type) => type === 'footer'));

    _rejectIconTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate((type) => type === 'rejecticon'));

    _acceptIconTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate((type) => type === 'accepticon'));

    _messageTemplate = computed<TemplateRef<ConfirmDialogMessageTemplateContext> | undefined>(() => this.findTemplate((type) => type === 'message'));

    _iconTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate((type) => type === 'icon'));

    _headlessTemplate = computed<TemplateRef<ConfirmDialogHeadlessTemplateContext> | undefined>(() => this.findTemplate((type) => type === 'headless'));

    confirmation = signal<Nullable<Confirmation>>(undefined);

    // follows the `visible` input and is written when a confirmation is requested or closed
    _visible = linkedSignal<any>(() => this.visible());

    maskVisible = signal<boolean | undefined>(undefined);

    dialog: Nullable<Dialog>;

    wrapper: Nullable<HTMLElement>;

    contentContainer: Nullable<HTMLDivElement>;

    preWidth: number | undefined;

    styleElement = signal<any>(undefined);

    id = uuid('pn_id_');

    ariaLabelledBy: string | null = this.getAriaLabelledBy();

    constructor() {
        super();
        this.confirmationService.requireConfirmation$.pipe(takeUntilDestroyed()).subscribe((confirmation) => {
            if (!confirmation) {
                this.hide();
                return;
            }
            if (confirmation.key === this.key()) {
                this.confirmation.set(confirmation);

                if (confirmation.accept) {
                    confirmation.acceptEvent = new Subject();
                    confirmation.acceptEvent.subscribe(confirmation.accept as () => void);
                }

                if (confirmation.reject) {
                    confirmation.rejectEvent = new Subject();
                    confirmation.rejectEvent.subscribe(confirmation.reject as () => void);
                }

                this._visible.set(true);
            }
        });

        this.config.translationObserver.pipe(takeUntilDestroyed()).subscribe(() => {
            if (this._visible()) {
                this.cd.markForCheck();
            }
        });

        // what the `visible` setter did after storing a value, for the input and for internal writes alike
        effect(() => {
            const visible = this._visible();

            untracked(() => {
                if (visible && !this.maskVisible()) {
                    this.maskVisible.set(true);
                }
            });
        });

        afterEveryRender(() => {
            this.bindDirectiveInstance.setAttrs(this.ptm('host'));
        });
    }

    onInit() {
        if (this.breakpoints()) {
            this.createStyle();
        }
    }

    private findTemplate(matches: (type: string) => boolean): TemplateRef<any> | undefined {
        return this.templates()
            .filter((item) => matches(item.getType()))
            .at(-1)?.template;
    }

    getAriaLabelledBy() {
        return this.header() !== null ? uuid('pn_id_') + '_header' : null;
    }

    option(name: string, k?: string) {
        const confirmation: { [key: string]: any } = this.confirmation() ?? {};
        const source: { [key: string]: any } = Object.prototype.hasOwnProperty.call(confirmation, name) ? confirmation : this;

        if (Object.prototype.hasOwnProperty.call(source, name)) {
            const value = k ? source[name]?.[k] : source[name];
            return typeof value === 'function' ? value() : value;
        }

        return undefined;
    }

    getButtonStyleClass(cx: string, opt: string): string {
        const cxClass = this.cx(cx);
        const optionClass = this.option(opt);

        return [cxClass, optionClass].filter(Boolean).join(' ');
    }

    getElementToFocus() {
        if (!this.dialog?.el?.nativeElement) return;

        switch (this.option('defaultFocus')) {
            case 'accept':
                return findSingle(this.dialog.el.nativeElement, '.p-confirm-dialog-accept');

            case 'reject':
                return findSingle(this.dialog.el.nativeElement, '.p-confirm-dialog-reject');

            case 'close':
                return findSingle(this.dialog.el.nativeElement, '.p-dialog-header-close');

            case 'none':
                return null;

            //backward compatibility
            default:
                return findSingle(this.dialog.el.nativeElement, '.p-confirm-dialog-accept');
        }
    }

    createStyle() {
        if (!this.styleElement()) {
            this.styleElement.set(this.document.createElement('style'));
            this.styleElement().type = 'text/css';
            setAttribute(this.styleElement(), 'nonce', this.config?.csp()?.nonce);
            this.document.head.appendChild(this.styleElement());
            let innerHTML = '';
            for (let breakpoint in this.breakpoints()) {
                innerHTML += `
                    @media screen and (max-width: ${breakpoint}) {
                        .p-dialog[${this.id}] {
                            width: ${this.breakpoints()[breakpoint]} !important;
                        }
                    }
                `;
            }

            this.styleElement().innerHTML = innerHTML;
            setAttribute(this.styleElement(), 'nonce', this.config?.csp()?.nonce);
        }
    }

    close() {
        this.confirmation()?.rejectEvent?.next(ConfirmEventType.CANCEL);

        this.hide(ConfirmEventType.CANCEL);
    }

    hide(type?: ConfirmEventType) {
        this.onHide.emit(type);
        this._visible.set(false);
        // Unsubscribe from confirmation events when the dialogue is closed, because events are created when the dialogue is opened.
        this.unsubscribeConfirmationEvents();
    }

    onDialogHide() {
        this.confirmation.set(null);
    }

    destroyStyle() {
        if (this.styleElement()) {
            this.document.head.removeChild(this.styleElement());
            this.styleElement.set(null);
        }
    }

    onDestroy() {
        // Unsubscribe from confirmation events if the dialogue is opened and this component is somehow destroyed.
        this.unsubscribeConfirmationEvents();

        this.destroyStyle();
    }

    onVisibleChange(value: boolean) {
        if (!value) {
            this.close();
        } else {
            this._visible.set(value);
        }
    }

    onAccept() {
        this.confirmation()?.acceptEvent?.next(undefined);
        this.hide(ConfirmEventType.ACCEPT);
    }

    onReject() {
        this.confirmation()?.rejectEvent?.next(ConfirmEventType.REJECT);

        this.hide(ConfirmEventType.REJECT);
    }

    unsubscribeConfirmationEvents() {
        const confirmation = this.confirmation();

        if (confirmation) {
            confirmation.acceptEvent?.unsubscribe();
            confirmation.rejectEvent?.unsubscribe();
        }
    }

    get acceptButtonLabel(): string {
        return this.option('acceptLabel') || this.getAcceptButtonProps()?.label || this.config.getTranslation(TranslationKeys.ACCEPT);
    }

    get rejectButtonLabel(): string {
        return this.option('rejectLabel') || this.getRejectButtonProps()?.label || this.config.getTranslation(TranslationKeys.REJECT);
    }

    getAcceptButtonProps() {
        return this.option('acceptButtonProps');
    }

    getRejectButtonProps() {
        return this.option('rejectButtonProps');
    }
}

@NgModule({
    imports: [ConfirmDialog, SharedModule],
    exports: [ConfirmDialog, SharedModule]
})
export class ConfirmDialogModule {}
