import { CommonModule, isPlatformBrowser } from '@angular/common';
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
    model,
    NgModule,
    NgZone,
    numberAttribute,
    signal,
    TemplateRef,
    untracked,
    ViewEncapsulation,
    ViewRef,
    viewChild,
    contentChild,
    contentChildren,
    output
} from '@angular/core';
import { MotionEvent, MotionOptions } from '@openng/optimus-ui-motion';
import { addStyle, appendChild, getOuterHeight, getOuterWidth, getViewport, hasClass, removeClass, setAttribute, uuid } from '@openng/optimus-ui-utils';
import { OverlayService, PrimeTemplate, SharedModule, TranslationKeys } from '@openng/optimus-ui/api';
import { BaseComponent, PARENT_INSTANCE } from '@openng/optimus-ui/basecomponent';
import { Bind } from '@openng/optimus-ui/bind';
import { Button, ButtonProps } from '@openng/optimus-ui/button';
import { blockBodyScroll, DomHandler, unblockBodyScroll } from '@openng/optimus-ui/dom';
import { FocusTrap } from '@openng/optimus-ui/focustrap';
import { TimesIcon, WindowMaximizeIcon, WindowMinimizeIcon } from '@openng/optimus-ui/icons';
import { MotionModule } from '@openng/optimus-ui/motion';
import { Nullable, VoidListener } from '@openng/optimus-ui/ts-helpers';
import { DialogPassThrough } from '@openng/optimus-ui/types/dialog';
import { ZIndexUtils } from '@openng/optimus-ui/utils';
import { DialogStyle } from './style/dialogstyle';

/**
 * Dialog is a container to display content in an overlay window.
 * @group Components
 */
@Component({
    selector: 'p-dialog',
    imports: [CommonModule, Button, FocusTrap, TimesIcon, WindowMaximizeIcon, WindowMinimizeIcon, SharedModule, Bind, MotionModule],
    template: `
        @if (renderMask()) {
            <div
                [class]="cn(cx('mask'), maskStyleClass())"
                [style]="sx('mask')"
                [ngStyle]="maskStyle()"
                [pBind]="ptm('mask')"
                [pMotion]="maskVisible()"
                [pMotionAppear]="true"
                [pMotionEnterActiveClass]="modal() ? 'p-overlay-mask-enter-active' : ''"
                [pMotionLeaveActiveClass]="modal() ? 'p-overlay-mask-leave-active' : ''"
                [pMotionOptions]="computedMaskMotionOptions()"
                (pMotionOnAfterLeave)="onMaskAfterLeave()"
                [attr.data-p-scrollblocker-active]="modal() || blockScroll()"
                [attr.data-p]="dataP"
            >
                @if (renderDialog()) {
                    <div
                        #container
                        [class]="cn(cx('root'), styleClass())"
                        [style]="sx('root')"
                        [ngStyle]="style()"
                        [pBind]="ptm('root')"
                        pFocusTrap
                        [pFocusTrapDisabled]="focusTrap() === false"
                        [pMotion]="visible()"
                        [pMotionAppear]="true"
                        [pMotionName]="'p-dialog'"
                        [pMotionOptions]="computedMotionOptions()"
                        (pMotionOnBeforeEnter)="onBeforeEnter($event)"
                        (pMotionOnAfterEnter)="onAfterEnter($event)"
                        (pMotionOnBeforeLeave)="onBeforeLeave($event)"
                        (pMotionOnAfterLeave)="onAfterLeave($event)"
                        [attr.role]="role()"
                        [attr.aria-labelledby]="computedAriaLabelledBy()"
                        [attr.aria-modal]="true"
                        [attr.data-p]="dataP"
                    >
                        <ng-container *ngIf="$headlessTemplate(); else notHeadless">
                            <ng-container *ngTemplateOutlet="$headlessTemplate()"></ng-container>
                        </ng-container>

                        <ng-template #notHeadless>
                            <div *ngIf="resizable()" [class]="cx('resizeHandle')" [pBind]="ptm('resizeHandle')" [style.z-index]="90" (mousedown)="initResize($event)"></div>
                            <div #titlebar [class]="cx('header')" [pBind]="ptm('header')" (mousedown)="initDrag($event)" *ngIf="showHeader()">
                                <span [id]="headerId()" [class]="cx('title')" [pBind]="ptm('title')" *ngIf="!_headerTemplate() && !headerTemplate() && !headerT()">{{ header() }}</span>
                                <ng-container *ngTemplateOutlet="_headerTemplate() || headerTemplate() || headerT(); context: { ariaLabelledBy: computedAriaLabelledBy() }"></ng-container>
                                <div [class]="cx('headerActions')" [pBind]="ptm('headerActions')">
                                    <p-button
                                        [pt]="ptm('pcMaximizeButton')"
                                        *ngIf="maximizable()"
                                        [styleClass]="cx('pcMaximizeButton')"
                                        [ariaLabel]="maximized() ? minimizeLabel : maximizeLabel"
                                        (onClick)="maximize()"
                                        (keydown.enter)="maximize()"
                                        [tabindex]="maximizable() ? '0' : '-1'"
                                        [buttonProps]="maximizeButtonProps()"
                                        [unstyled]="unstyled()"
                                        [attr.data-pc-group-section]="'headericon'"
                                    >
                                        <ng-template #icon>
                                            <span *ngIf="maximizeIcon() && !_maximizeiconTemplate() && !_minimizeiconTemplate()" [ngClass]="maximized() ? minimizeIcon() : maximizeIcon()"></span>
                                            <ng-container *ngIf="!maximizeIcon() && !maximizeButtonProps()?.icon">
                                                <svg data-p-icon="window-maximize" *ngIf="!maximized() && !_maximizeiconTemplate() && !maximizeIconTemplate() && !maximizeIconT()" />
                                                <svg data-p-icon="window-minimize" *ngIf="maximized() && !_minimizeiconTemplate() && !minimizeIconTemplate() && !minimizeIconT()" />
                                            </ng-container>
                                            <ng-container *ngIf="!maximized()">
                                                <ng-template *ngTemplateOutlet="_maximizeiconTemplate() || maximizeIconTemplate() || maximizeIconT()"></ng-template>
                                            </ng-container>
                                            <ng-container *ngIf="maximized()">
                                                <ng-template *ngTemplateOutlet="_minimizeiconTemplate() || minimizeIconTemplate() || minimizeIconT()"></ng-template>
                                            </ng-container>
                                        </ng-template>
                                    </p-button>
                                    <p-button
                                        [pt]="ptm('pcCloseButton')"
                                        *ngIf="closable()"
                                        [styleClass]="cx('pcCloseButton')"
                                        [ariaLabel]="closeAriaLabel()"
                                        (onClick)="close($event)"
                                        (keydown.enter)="close($event)"
                                        [tabindex]="closeTabindex()"
                                        [buttonProps]="closeButtonProps()"
                                        [unstyled]="unstyled()"
                                        [attr.data-pc-group-section]="'headericon'"
                                    >
                                        <ng-template #icon>
                                            <ng-container *ngIf="!_closeiconTemplate() && !closeIconTemplate() && !closeIconT() && !closeButtonProps()?.icon">
                                                <span *ngIf="closeIcon()" [class]="closeIcon()"></span>
                                                <svg data-p-icon="times" *ngIf="!closeIcon()" />
                                            </ng-container>
                                            <span *ngIf="_closeiconTemplate() || closeIconTemplate() || closeIconT()">
                                                <ng-template *ngTemplateOutlet="_closeiconTemplate() || closeIconTemplate() || closeIconT()"></ng-template>
                                            </span>
                                        </ng-template>
                                    </p-button>
                                </div>
                            </div>
                            <div #content [class]="cn(cx('content'), contentStyleClass())" [ngStyle]="contentStyle()" [pBind]="ptm('content')">
                                <ng-content></ng-content>
                                <ng-container *ngTemplateOutlet="_contentTemplate() || contentTemplate() || contentT()"></ng-container>
                            </div>
                            <div #footer [class]="cx('footer')" [pBind]="ptm('footer')" *ngIf="_footerTemplate() || footerTemplate() || footerT()">
                                <ng-content select="p-footer"></ng-content>
                                <ng-container *ngTemplateOutlet="_footerTemplate() || footerTemplate() || footerT()"></ng-container>
                            </div>
                        </ng-template>
                    </div>
                }
            </div>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [DialogStyle, { provide: PARENT_INSTANCE, useExisting: Dialog }],
    hostDirectives: [Bind]
})
export class Dialog extends BaseComponent<DialogPassThrough> {
    componentName = 'Dialog';

    readonly hostName = input<string>('');

    bindDirectiveInstance = inject(Bind, { self: true });

    constructor() {
        super();

        // what the `visible` setter did: a dialog that becomes visible renders its mask and its container
        effect(() => {
            const visible = this.visible();

            untracked(() => {
                if (visible && !this.maskVisible()) {
                    this.maskVisible.set(true);
                    this.renderMask.set(true);
                    this.renderDialog.set(true);
                }
            });
        });

        afterEveryRender(() => {
            this.bindDirectiveInstance.setAttrs(this.ptm('host'));
        });
    }

    /**
     * Title text of the dialog.
     * @group Props
     */
    header = input<string | undefined>(undefined);
    /**
     * Enables dragging to change the position using header.
     * @group Props
     */
    readonly draggable = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Enables resizing of the content.
     * @group Props
     */
    readonly resizable = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Style of the content section.
     * @group Props
     */
    readonly contentStyle = input<any>(undefined);
    /**
     * Style class of the content.
     * @group Props
     */
    readonly contentStyleClass = input<string | undefined>(undefined);
    /**
     * Defines if background should be blocked when dialog is displayed.
     * @group Props
     */
    readonly modal = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Specifies if pressing escape key should hide the dialog.
     * @group Props
     */
    readonly closeOnEscape = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Specifies if clicking the modal background should hide the dialog.
     * @group Props
     */
    readonly dismissableMask = input<boolean, unknown>(false, { transform: booleanAttribute });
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
     * Object literal to define widths per screen size.
     * @group Props
     */
    readonly breakpoints = input<any>(undefined);
    /**
     * Style class of the component.
     * @group Props
     */
    readonly styleClass = input<string | undefined>(undefined);
    /**
     * Style class of the mask.
     * @group Props
     */
    readonly maskStyleClass = input<string | undefined>(undefined);
    /**
     * Style of the mask.
     * @group Props
     */
    readonly maskStyle = input<{ [klass: string]: any } | null | undefined>(undefined);
    /**
     * Whether to show the header or not.
     * @group Props
     */
    readonly showHeader = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether background scroll should be blocked when dialog is visible.
     * @group Props
     */
    readonly blockScroll = input<boolean, unknown>(false, { transform: booleanAttribute });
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
     * Minimum value for the left coordinate of dialog in dragging.
     * @group Props
     */
    readonly minX = input<number, unknown>(0, { transform: numberAttribute });
    /**
     * Minimum value for the top coordinate of dialog in dragging.
     * @group Props
     */
    readonly minY = input<number, unknown>(0, { transform: numberAttribute });
    /**
     * When enabled, first focusable element receives focus on show.
     * @group Props
     */
    readonly focusOnShow = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the dialog can be displayed full screen.
     * @group Props
     */
    readonly maximizable = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Keeps dialog in the viewport.
     * @group Props
     */
    readonly keepInViewport = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * When enabled, can only focus on elements inside the dialog.
     * @group Props
     */
    readonly focusTrap = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Transition options of the animation.
     * @deprecated since v21.0.0. Use `motionOptions` instead.
     * @group Props
     */
    readonly transitionOptions = input<string>('150ms cubic-bezier(0, 0, 0.2, 1)');
    /**
     * The motion options for the mask.
     * @group Props
     */
    maskMotionOptions = input<MotionOptions | undefined>(undefined);

    computedMaskMotionOptions = computed<MotionOptions>(() => {
        return {
            ...this.ptm('maskMotion'),
            ...this.maskMotionOptions()
        };
    });
    /**
     * The motion options.
     * @group Props
     */
    motionOptions = input<MotionOptions | undefined>(undefined);

    computedMotionOptions = computed<MotionOptions>(() => {
        return {
            ...this.ptm('motion'),
            ...this.motionOptions()
        };
    });
    /**
     * Name of the close icon.
     * @group Props
     */
    readonly closeIcon = input<string | undefined>(undefined);
    /**
     * Defines a string that labels the close button for accessibility.
     * @group Props
     */
    readonly closeAriaLabel = input<string | undefined>(undefined);
    /**
     * Index of the close button in tabbing order.
     * @group Props
     */
    readonly closeTabindex = input<string>('0');
    /**
     * Name of the minimize icon.
     * @group Props
     */
    readonly minimizeIcon = input<string | undefined>(undefined);
    /**
     * Name of the maximize icon.
     * @group Props
     */
    readonly maximizeIcon = input<string | undefined>(undefined);
    /**
     * Used to pass all properties of the ButtonProps to the Button component.
     * @group Props
     */
    readonly closeButtonProps = input<ButtonProps>({
        severity: 'secondary',
        variant: 'text',
        rounded: true
    });
    /**
     * Used to pass all properties of the ButtonProps to the Button component.
     * @group Props
     */
    readonly maximizeButtonProps = input<ButtonProps>({
        severity: 'secondary',
        variant: 'text',
        rounded: true
    });
    /**
     * Specifies the visibility of the dialog.
     * @group Props
     */
    readonly visible = model<boolean>(false);
    /**
     * Inline style of the component.
     * @group Props
     */
    readonly style = input<any>(undefined);
    /**
     * Position of the dialog.
     * @group Props
     */
    readonly position = input<'center' | 'top' | 'bottom' | 'left' | 'right' | 'topleft' | 'topright' | 'bottomleft' | 'bottomright'>(undefined as any);
    /**
     * Role attribute of html element.
     * @group Emits
     */
    readonly role = input<string>('dialog');
    /**
     * Identifier of the element that labels the dialog. Defaults to the id of the generated header title.
     * @group Props
     */
    ariaLabelledBy = input<string | undefined>(undefined);
    /**
     * Target element to attach the overlay, valid values are "body" or a local ng-template variable of another element (note: use binding with brackets for template variables, e.g. [appendTo]="mydiv" for a div element having #mydiv as variable name).
     * @defaultValue 'self'
     * @group Props
     */
    appendTo = input<HTMLElement | ElementRef | TemplateRef<any> | 'self' | 'body' | null | undefined | any>(undefined);
    /**
     * Callback to invoke when dialog is shown.
     * @group Emits
     */
    readonly onShow = output<any>();
    /**
     * Callback to invoke when dialog is hidden.
     * @group Emits
     */
    readonly onHide = output<any>();
    /**
     * Callback to invoke when dialog resizing is initiated.
     * @param {MouseEvent} event - Mouse event.
     * @group Emits
     */
    readonly onResizeInit = output<MouseEvent>();
    /**
     * Callback to invoke when dialog resizing is completed.
     * @param {MouseEvent} event - Mouse event.
     * @group Emits
     */
    readonly onResizeEnd = output<MouseEvent>();
    /**
     * Callback to invoke when dialog dragging is completed.
     * @param {DragEvent} event - Drag event.
     * @group Emits
     */
    readonly onDragEnd = output<DragEvent>();
    /**
     * Callback to invoke when dialog maximized or unmaximized.
     * @group Emits
     */
    readonly onMaximize = output<any>();

    readonly headerViewChild = viewChild<Nullable<ElementRef>>('titlebar');

    readonly contentViewChild = viewChild<Nullable<ElementRef>>('content');

    readonly footerViewChild = viewChild<Nullable<ElementRef>>('footer');
    /**
     * Header template.
     * @group Templates
     */
    readonly headerTemplate = input<TemplateRef<void> | undefined>(undefined, { alias: 'content' });
    /**
     * Content template.
     * @group Templates
     */
    readonly contentTemplate = input<TemplateRef<void> | undefined>(undefined);
    /**
     * Footer template.
     * @group Templates
     */
    readonly footerTemplate = input<TemplateRef<void> | undefined>(undefined);
    /**
     * Close icon template.
     * @group Templates
     */
    readonly closeIconTemplate = input<TemplateRef<void> | undefined>(undefined);
    /**
     * Maximize icon template.
     * @group Templates
     */
    readonly maximizeIconTemplate = input<TemplateRef<void> | undefined>(undefined);
    /**
     * Minimize icon template.
     * @group Templates
     */
    readonly minimizeIconTemplate = input<TemplateRef<void> | undefined>(undefined);
    /**
     * Headless template.
     * @group Templates
     */
    readonly headlessTemplate = input<TemplateRef<void> | undefined>(undefined);

    /**
     * Custom header template.
     * @group Templates
     */
    readonly _headerTemplate = contentChild<TemplateRef<void>>('header', { descendants: false });

    /**
     * Custom content template.
     * @group Templates
     */
    readonly _contentTemplate = contentChild<TemplateRef<void>>('content', { descendants: false });

    /**
     * Custom footer template.
     * @group Templates
     */
    readonly _footerTemplate = contentChild<TemplateRef<void>>('footer', { descendants: false });

    /**
     * Custom close icon template.
     * @group Templates
     */
    readonly _closeiconTemplate = contentChild<TemplateRef<void>>('closeicon', { descendants: false });

    /**
     * Custom maximize icon template.
     * @group Templates
     */
    readonly _maximizeiconTemplate = contentChild<TemplateRef<void>>('maximizeicon', { descendants: false });

    /**
     * Custom minimize icon template.
     * @group Templates
     */
    readonly _minimizeiconTemplate = contentChild<TemplateRef<void>>('minimizeicon', { descendants: false });

    /**
     * Custom headless template.
     * @group Templates
     */
    readonly _headlessTemplate = contentChild<TemplateRef<void>>('headless', { descendants: false });

    $appendTo = computed(() => this.appendTo() || this.config.overlayAppendTo());

    renderMask = signal<boolean>(false);

    renderDialog = signal<boolean>(false);

    maskVisible = signal<boolean | undefined>(undefined);

    container = signal<Nullable<HTMLElement>>(null);

    wrapper = signal<Nullable<HTMLElement>>(undefined);

    dragging = signal<boolean | undefined>(undefined);

    headerId = computed<string | null>(() => (this.header() !== null ? this.id + '_header' : null));

    /**
     * Resolved headless template of any of the supported sources.
     */
    $headlessTemplate = computed<TemplateRef<void> | undefined>(() => this._headlessTemplate() || this.headlessTemplate() || this.headlessT());

    computedAriaLabelledBy = computed<string | null>(() => this.ariaLabelledBy() ?? (this.$headlessTemplate() || !this.showHeader() ? null : this.headerId()));

    documentDragListener = signal<VoidListener>(undefined);

    documentDragEndListener = signal<VoidListener>(undefined);

    resizing = signal<boolean | undefined>(undefined);

    documentResizeListener = signal<VoidListener>(undefined);

    documentResizeEndListener = signal<VoidListener>(undefined);

    documentEscapeListener = signal<VoidListener>(undefined);

    maskClickListener = signal<VoidListener>(undefined);

    lastPageX = signal<number | undefined>(undefined);

    lastPageY = signal<number | undefined>(undefined);

    preventVisibleChangePropagation: boolean | undefined;

    maximized = signal<boolean | undefined>(undefined);

    preMaximizeContentHeight: number | undefined;

    preMaximizeContainerWidth: number | undefined;

    preMaximizeContainerHeight: number | undefined;

    preMaximizePageX: number | undefined;

    preMaximizePageY: number | undefined;

    id: string = uuid('pn_id_');

    // the last style object that was bound; `_style` starts as a copy of it and is then changed by dragging and resizing
    originalStyle = linkedSignal<any, any>({ source: () => this.style(), computation: (style, previous) => (style ? style : previous?.value) });

    _style = linkedSignal<any, any>({ source: () => this.style(), computation: (style, previous) => (style ? { ...style } : (previous?.value ?? {})) });

    transformOptions: any = 'scale(0.7)';

    styleElement = signal<any>(undefined);

    private window: Window;

    _componentStyle = inject(DialogStyle);

    headerT = computed<TemplateRef<void> | undefined>(() => this.findTemplate((type) => type === 'header'));

    // any `pTemplate` that is not one of the other named types is the content template
    contentT = computed<TemplateRef<void> | undefined>(() => this.findTemplate((type) => !['closeicon', 'footer', 'header', 'headless', 'maximizeicon', 'minimizeicon'].includes(type)));

    footerT = computed<TemplateRef<void> | undefined>(() => this.findTemplate((type) => type === 'footer'));

    closeIconT = computed<TemplateRef<void> | undefined>(() => this.findTemplate((type) => type === 'closeicon'));

    maximizeIconT = computed<TemplateRef<void> | undefined>(() => this.findTemplate((type) => type === 'maximizeicon'));

    minimizeIconT = computed<TemplateRef<void> | undefined>(() => this.findTemplate((type) => type === 'minimizeicon'));

    headlessT = computed<TemplateRef<void> | undefined>(() => this.findTemplate((type) => type === 'headless'));

    private zIndexForLayering = signal<number | undefined>(undefined);

    get maximizeLabel(): string {
        return this.config.getTranslation(TranslationKeys.ARIA)['maximizeLabel'];
    }

    get minimizeLabel(): string {
        return this.config.getTranslation(TranslationKeys.ARIA)['minimizeLabel'];
    }
    zone: NgZone = inject(NgZone);

    private overlayService: OverlayService = inject(OverlayService);

    get maskClass() {
        const positions = ['left', 'right', 'top', 'topleft', 'topright', 'bottom', 'bottomleft', 'bottomright'];
        const pos = positions.find((item) => item === this.position());

        return {
            'p-dialog-mask': true,
            'p-overlay-mask': this.modal() || this.dismissableMask(),
            [`p-dialog-${pos}`]: pos
        };
    }

    onInit() {
        if (this.breakpoints()) {
            this.createStyle();
        }
    }

    readonly templates = contentChildren(PrimeTemplate);

    private findTemplate(matches: (type: string) => boolean): TemplateRef<any> | undefined {
        return this.templates()
            .filter((item) => matches(item.getType()))
            .at(-1)?.template;
    }

    parseDurationToMilliseconds(durationString: string): number | undefined {
        const transitionTimeRegex = /([\d\.]+)(ms|s)\b/g;
        let totalMilliseconds = 0;
        let match;
        while ((match = transitionTimeRegex.exec(durationString)) !== null) {
            const value = parseFloat(match[1]);
            const unit = match[2];
            if (unit === 'ms') {
                totalMilliseconds += value;
            } else if (unit === 's') {
                totalMilliseconds += value * 1000;
            }
        }
        if (totalMilliseconds === 0) {
            return undefined;
        }
        return totalMilliseconds;
    }

    _focus(focusParentElement?: HTMLElement): boolean {
        if (focusParentElement) {
            const timeoutDuration = this.parseDurationToMilliseconds(this.transitionOptions());
            let _focusableElements = DomHandler.getFocusableElements(focusParentElement);
            if (_focusableElements && _focusableElements.length > 0) {
                this.zone.runOutsideAngular(() => {
                    setTimeout(() => _focusableElements[0].focus(), timeoutDuration || 5);
                });
                return true;
            }
        }

        return false;
    }

    focus(focusParentElement: HTMLElement = this.contentViewChild()?.nativeElement) {
        let focused = this._focus(focusParentElement);

        if (!focused) {
            focused = this._focus(this.footerViewChild()?.nativeElement);
            if (!focused) {
                focused = this._focus(this.headerViewChild()?.nativeElement);
                if (!focused) {
                    this._focus(this.contentViewChild()?.nativeElement);
                }
            }
        }
    }

    close(event: Event) {
        this.visible.set(false);
        event.preventDefault();
    }

    enableModality() {
        if (this.closable() && this.dismissableMask()) {
            this.maskClickListener.set(
                this.renderer.listen(this.wrapper(), 'mousedown', (event: any) => {
                    if (this.wrapper()?.isSameNode(event.target)) {
                        this.close(event);
                    }
                })
            );
        }

        if (this.modal()) {
            blockBodyScroll();
        }
    }

    disableModality() {
        if (this.wrapper()) {
            if (this.dismissableMask()) {
                this.unbindMaskClickListener();
            }

            // for nested dialogs w/modal
            const scrollBlockers = document.querySelectorAll('[data-p-scrollblocker-active="true"]');

            if (this.modal() && scrollBlockers && scrollBlockers.length == 1) {
                unblockBodyScroll();
            }

            if (!(this.cd as ViewRef).destroyed) {
                this.cd.detectChanges();
            }
        }
    }

    maximize() {
        this.maximized.set(!this.maximized());

        if (!this.modal() && !this.blockScroll()) {
            if (this.maximized()) {
                blockBodyScroll();
            } else {
                unblockBodyScroll();
            }
        }

        this.onMaximize.emit({ maximized: this.maximized() });
    }

    unbindMaskClickListener() {
        if (this.maskClickListener()) {
            this.maskClickListener()?.();
            this.maskClickListener.set(null);
        }
    }

    moveOnTop() {
        if (this.autoZIndex()) {
            ZIndexUtils.set('modal', this.container(), this.baseZIndex() + this.config.zIndex.modal);
            (this.wrapper() as HTMLElement).style.zIndex = String(parseInt((this.container() as HTMLDivElement).style.zIndex, 10) - 1);
        } else {
            this.zIndexForLayering.set(ZIndexUtils.generateZIndex('modal', (this.baseZIndex() ?? 0) + this.config.zIndex.modal));
        }
    }

    createStyle() {
        if (isPlatformBrowser(this.platformId)) {
            if (!this.styleElement() && !this.$unstyled()) {
                this.styleElement.set(this.renderer.createElement('style'));
                this.styleElement().type = 'text/css';
                setAttribute(this.styleElement(), 'nonce', this.config?.csp()?.nonce);
                this.renderer.appendChild(this.document.head, this.styleElement());
                let innerHTML = '';
                for (let breakpoint in this.breakpoints()) {
                    innerHTML += `
                        @media screen and (max-width: ${breakpoint}) {
                            .p-dialog[${this.id}]:not(.p-dialog-maximized) {
                                width: ${this.breakpoints()[breakpoint]} !important;
                            }
                        }
                    `;
                }

                this.renderer.setProperty(this.styleElement(), 'innerHTML', innerHTML);
                setAttribute(this.styleElement(), 'nonce', this.config?.csp()?.nonce);
            }
        }
    }

    initDrag(event: MouseEvent) {
        const target = event.target as HTMLElement;
        const closestDiv = target.closest('div');

        if (closestDiv?.getAttribute('data-pc-section') === 'headeractions') {
            return;
        }

        if (this.draggable()) {
            this.dragging.set(true);
            this.lastPageX.set(event.pageX);
            this.lastPageY.set(event.pageY);

            (this.container() as HTMLDivElement).style.margin = '0';
            this.document.body.setAttribute('data-p-unselectable-text', 'true');
            !this.$unstyled() && addStyle(this.document.body, { 'user-select': 'none' });
        }
    }

    onDrag(event: MouseEvent) {
        if (this.dragging() && this.container()) {
            const containerWidth = getOuterWidth(this.container() as HTMLDivElement);
            const containerHeight = getOuterHeight(this.container() as HTMLDivElement);
            const deltaX = event.pageX - (this.lastPageX() as number);
            const deltaY = event.pageY - (this.lastPageY() as number);
            const offset = this.container()!.getBoundingClientRect();

            const containerComputedStyle = getComputedStyle(this.container() as HTMLDivElement);

            const leftMargin = parseFloat(containerComputedStyle.marginLeft);
            const topMargin = parseFloat(containerComputedStyle.marginTop);

            const leftPos = offset.left + deltaX - leftMargin;
            const topPos = offset.top + deltaY - topMargin;
            const viewport = getViewport();

            this.container()!.style.position = 'fixed';

            if (this.keepInViewport()) {
                if (leftPos >= this.minX() && leftPos + containerWidth < viewport.width) {
                    this._style.update((style) => ({ ...style, left: `${leftPos}px` }));
                    this.lastPageX.set(event.pageX);
                    this.container()!.style.left = `${leftPos}px`;
                }

                if (topPos >= this.minY() && topPos + containerHeight < viewport.height) {
                    this._style.update((style) => ({ ...style, top: `${topPos}px` }));
                    this.lastPageY.set(event.pageY);
                    this.container()!.style.top = `${topPos}px`;
                }
            } else {
                this.lastPageX.set(event.pageX);
                this.container()!.style.left = `${leftPos}px`;
                this.lastPageY.set(event.pageY);
                this.container()!.style.top = `${topPos}px`;
            }

            this.overlayService.emitParentDrag(this.container()!);
        }
    }

    endDrag(event: DragEvent) {
        if (this.dragging()) {
            this.dragging.set(false);
            this.document.body.removeAttribute('data-p-unselectable-text');
            !this.$unstyled() && (this.document.body.style['user-select'] = '');
            this.cd.detectChanges();
            this.onDragEnd.emit(event);
        }
    }

    resetPosition() {
        (this.container() as HTMLDivElement).style.position = '';
        (this.container() as HTMLDivElement).style.left = '';
        (this.container() as HTMLDivElement).style.top = '';
        (this.container() as HTMLDivElement).style.margin = '';
    }

    //backward compatibility
    center() {
        this.resetPosition();
    }

    initResize(event: MouseEvent) {
        if (this.resizable()) {
            this.resizing.set(true);
            this.lastPageX.set(event.pageX);
            this.lastPageY.set(event.pageY);

            this.document.body.setAttribute('data-p-unselectable-text', 'true');
            !this.$unstyled() && addStyle(this.document.body, { 'user-select': 'none' });
            this.onResizeInit.emit(event);
        }
    }

    onResize(event: MouseEvent) {
        if (this.resizing()) {
            let deltaX = event.pageX - (this.lastPageX() as number);
            let deltaY = event.pageY - (this.lastPageY() as number);
            let containerWidth = getOuterWidth(this.container() as HTMLDivElement);
            let containerHeight = getOuterHeight(this.container() as HTMLDivElement);
            const contentViewChild = this.contentViewChild();
            let contentHeight = getOuterHeight(contentViewChild?.nativeElement);
            let newWidth = containerWidth + deltaX;
            let newHeight = containerHeight + deltaY;
            let minWidth = (this.container() as HTMLDivElement).style.minWidth;
            let minHeight = (this.container() as HTMLDivElement).style.minHeight;
            let offset = (this.container() as HTMLDivElement).getBoundingClientRect();
            let viewport = getViewport();
            let hasBeenDragged = !parseInt((this.container() as HTMLDivElement).style.top) || !parseInt((this.container() as HTMLDivElement).style.left);

            if (hasBeenDragged) {
                newWidth += deltaX;
                newHeight += deltaY;
            }

            if ((!minWidth || newWidth > parseInt(minWidth)) && offset.left + newWidth < viewport.width) {
                this._style.update((style) => ({ ...style, width: newWidth + 'px' }));
                (this.container() as HTMLDivElement).style.width = this._style().width;
            }

            if ((!minHeight || newHeight > parseInt(minHeight)) && offset.top + newHeight < viewport.height) {
                (<ElementRef>contentViewChild).nativeElement.style.height = contentHeight + newHeight - containerHeight + 'px';

                if (this._style().height) {
                    this._style.update((style) => ({ ...style, height: newHeight + 'px' }));
                    (this.container() as HTMLDivElement).style.height = this._style().height;
                }
            }

            this.lastPageX.set(event.pageX);
            this.lastPageY.set(event.pageY);
        }
    }

    resizeEnd(event: MouseEvent) {
        if (this.resizing()) {
            this.resizing.set(false);
            this.document.body.removeAttribute('data-p-unselectable-text');
            !this.$unstyled() && (this.document.body.style['user-select'] = '');
            this.onResizeEnd.emit(event);
        }
    }

    bindGlobalListeners() {
        if (this.draggable()) {
            this.bindDocumentDragListener();
            this.bindDocumentDragEndListener();
        }

        if (this.resizable()) {
            this.bindDocumentResizeListeners();
        }

        if (this.closeOnEscape() && this.closable()) {
            this.bindDocumentEscapeListener();
        }
    }

    unbindGlobalListeners() {
        this.unbindDocumentDragListener();
        this.unbindDocumentDragEndListener();
        this.unbindDocumentResizeListeners();
        this.unbindDocumentEscapeListener();
    }

    bindDocumentDragListener() {
        if (!this.documentDragListener()) {
            this.zone.runOutsideAngular(() => {
                this.documentDragListener.set(this.renderer.listen(this.document.defaultView, 'mousemove', this.onDrag.bind(this)));
            });
        }
    }

    unbindDocumentDragListener() {
        if (this.documentDragListener()) {
            this.documentDragListener()?.();
            this.documentDragListener.set(null);
        }
    }

    bindDocumentDragEndListener() {
        if (!this.documentDragEndListener()) {
            this.zone.runOutsideAngular(() => {
                this.documentDragEndListener.set(this.renderer.listen(this.document.defaultView, 'mouseup', this.endDrag.bind(this)));
            });
        }
    }

    unbindDocumentDragEndListener() {
        if (this.documentDragEndListener()) {
            this.documentDragEndListener()?.();
            this.documentDragEndListener.set(null);
        }
    }

    bindDocumentResizeListeners() {
        if (!this.documentResizeListener() && !this.documentResizeEndListener()) {
            this.zone.runOutsideAngular(() => {
                this.documentResizeListener.set(this.renderer.listen(this.document.defaultView, 'mousemove', this.onResize.bind(this)));
                this.documentResizeEndListener.set(this.renderer.listen(this.document.defaultView, 'mouseup', this.resizeEnd.bind(this)));
            });
        }
    }

    unbindDocumentResizeListeners() {
        if (this.documentResizeListener() && this.documentResizeEndListener()) {
            this.documentResizeListener()?.();
            this.documentResizeEndListener()?.();
            this.documentResizeListener.set(null);
            this.documentResizeEndListener.set(null);
        }
    }

    bindDocumentEscapeListener() {
        const documentTarget: any = this.el ? this.el.nativeElement.ownerDocument : 'document';

        this.documentEscapeListener.set(
            this.renderer.listen(documentTarget, 'keydown', (event) => {
                if (event.key == 'Escape') {
                    const container = this.container();
                    if (!container) {
                        return;
                    }
                    const currentZIndex = ZIndexUtils.getCurrent();
                    if (parseInt(container.style.zIndex) == currentZIndex || this.zIndexForLayering() == currentZIndex) {
                        this.close(event);
                    }
                }
            })
        );
    }

    unbindDocumentEscapeListener() {
        if (this.documentEscapeListener()) {
            this.documentEscapeListener()?.();
            this.documentEscapeListener.set(null);
        }
    }

    appendContainer() {
        if (this.$appendTo() !== 'self') {
            appendChild(this.document.body, this.wrapper() as HTMLElement);
        }
    }

    restoreAppend() {
        if (this.container() && this.$appendTo() !== 'self') {
            this.renderer.appendChild(this.el.nativeElement, this.wrapper());
        }
    }

    onBeforeEnter(event: MotionEvent) {
        this.container.set(event.element as HTMLDivElement);
        this.wrapper.set(this.container()?.parentElement);
        this.$attrSelector && this.container()?.setAttribute(this.$attrSelector, '');
        this.appendContainer();
        this.moveOnTop();
        this.bindGlobalListeners();
        this.container()?.setAttribute(this.id, '');

        if (this.modal()) {
            this.enableModality();
        }
    }

    onAfterEnter() {
        if (this.focusOnShow()) {
            this.focus();
        }

        this.onShow.emit({});
    }

    onBeforeLeave() {
        if (this.modal()) {
            this.maskVisible.set(false);
        }
    }

    onAfterLeave() {
        this.onContainerDestroy();
        this.renderDialog.set(false);

        if (this.modal()) {
            this.renderMask.set(false);
        } else {
            this.maskVisible.set(false);
        }

        this.onHide.emit({});
        this.cd.markForCheck();
    }

    onMaskAfterLeave() {
        if (!this.renderDialog()) {
            this.renderMask.set(false);
        }
    }

    onContainerDestroy() {
        this.unbindGlobalListeners();
        this.dragging.set(false);

        if (this.maximized()) {
            removeClass(this.document.body, 'p-overflow-hidden');
            this.document.body.style.removeProperty('--scrollbar-width');
            this.maximized.set(false);
        }

        if (this.modal()) {
            this.disableModality();
        }

        if (hasClass(this.document.body, 'p-overflow-hidden')) {
            removeClass(this.document.body, 'p-overflow-hidden');
        }

        if (this.container() && this.autoZIndex()) {
            ZIndexUtils.clear(this.container());
        }
        if (this.zIndexForLayering()) {
            ZIndexUtils.revertZIndex(this.zIndexForLayering());
        }

        this.container.set(null);
        this.wrapper.set(null);

        this._style.set(this.originalStyle() ? { ...this.originalStyle() } : {});
    }

    destroyStyle() {
        if (this.styleElement()) {
            this.renderer.removeChild(this.document.head, this.styleElement());
            this.styleElement.set(null);
        }
    }

    onDestroy() {
        if (this.container()) {
            this.restoreAppend();
            this.onContainerDestroy();
        }

        this.destroyStyle();
    }

    get dataP() {
        return this.cn({
            maximized: this.maximized(),
            modal: this.modal()
        });
    }
}

@NgModule({
    imports: [Dialog, SharedModule],
    exports: [Dialog, SharedModule]
})
export class DialogModule {}
