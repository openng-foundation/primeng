import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
    afterEveryRender,
    afterNextRender,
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
    numberAttribute,
    signal,
    TemplateRef,
    untracked,
    ViewEncapsulation,
    viewChild,
    contentChild,
    contentChildren,
    output
} from '@angular/core';
import { MotionEvent, MotionOptions } from '@openng/optimus-ui-motion';
import { addClass, find, findSingle, focus, getAttribute, removeClass, setAttribute, uuid } from '@openng/optimus-ui-utils';
import { PrimeTemplate, SharedModule } from '@openng/optimus-ui/api';
import { BaseComponent, PARENT_INSTANCE } from '@openng/optimus-ui/basecomponent';
import { Bind, BindModule } from '@openng/optimus-ui/bind';
import { blockBodyScroll, unblockBodyScroll } from '@openng/optimus-ui/dom';
import { FocusTrap } from '@openng/optimus-ui/focustrap';
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon, TimesIcon } from '@openng/optimus-ui/icons';
import { MotionModule } from '@openng/optimus-ui/motion';
import { Ripple } from '@openng/optimus-ui/ripple';
import { VoidListener } from '@openng/optimus-ui/ts-helpers';
import { GalleriaCaptionTemplateContext, GalleriaIndicatorTemplateContext, GalleriaItemTemplateContext, GalleriaPassThrough, GalleriaResponsiveOptions, GalleriaThumbnailTemplateContext } from '@openng/optimus-ui/types/galleria';
import { ZIndexUtils } from '@openng/optimus-ui/utils';
import { GalleriaStyle } from './style/galleriastyle';

/**
 * Galleria is an advanced content gallery component.
 * @group Components
 */
@Component({
    selector: 'p-galleria',
    standalone: false,
    template: `
        @if (fullScreen()) {
            <div #container>
                @if (renderMask()) {
                    <div
                        [pBind]="ptm('mask')"
                        [pMotion]="maskVisible()"
                        [pMotionAppear]="true"
                        [pMotionEnterActiveClass]="fullScreen() ? 'p-overlay-mask-enter-active' : ''"
                        [pMotionLeaveActiveClass]="fullScreen() ? 'p-overlay-mask-leave-active' : ''"
                        [pMotionOptions]="computedMaskMotionOptions()"
                        (pMotionOnAfterLeave)="onMaskAfterLeave()"
                        [ngClass]="cx('mask')"
                        [class]="maskClass()"
                        [attr.role]="fullScreen() ? 'dialog' : 'region'"
                        [attr.aria-modal]="fullScreen() ? 'true' : undefined"
                        (click)="onMaskHide($event)"
                    >
                        @if (renderContent()) {
                            <div
                                pGalleriaContent
                                [pMotion]="visible()"
                                [pMotionAppear]="true"
                                [pMotionName]="'p-galleria'"
                                [pMotionOptions]="computedMotionOptions()"
                                (pMotionOnBeforeEnter)="onBeforeEnter($event)"
                                (pMotionOnBeforeLeave)="onBeforeLeave()"
                                (pMotionOnAfterLeave)="onAfterLeave()"
                                [value]="value()"
                                [activeIndex]="activeIndex()"
                                [numVisible]="numVisibleLimit() || numVisible()"
                                (maskHide)="onMaskHide()"
                                (activeItemChange)="onActiveItemChange($event)"
                                [ngStyle]="containerStyle()"
                                [pt]="pt()"
                                pFocusTrap
                                [pFocusTrapDisabled]="!fullScreen()"
                                [unstyled]="unstyled()"
                            ></div>
                        }
                    </div>
                }
            </div>
        } @else {
            <div pGalleriaContent [pt]="pt()" [unstyled]="unstyled()" [value]="value()" [activeIndex]="activeIndex()" [numVisible]="numVisibleLimit() || numVisible()" (activeItemChange)="onActiveItemChange($event)"></div>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [GalleriaStyle, { provide: PARENT_INSTANCE, useExisting: Galleria }],
    hostDirectives: [Bind]
})
export class Galleria extends BaseComponent<GalleriaPassThrough> {
    element = inject(ElementRef);

    componentName = 'Galleria';

    bindDirectiveInstance = inject(Bind, { self: true });

    constructor() {
        super();

        afterEveryRender(() => {
            this.bindDirectiveInstance.setAttrs(this.ptm('host'));
        });
    }
    /**
     * Index of the first item.
     * Emits its new value on active index change.
     * @group Props
     */
    readonly activeIndex = model<number>(0);
    /**
     * Whether to display the component on fullscreen.
     * @group Props
     */
    readonly fullScreen = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Unique identifier of the element.
     * @group Props
     */
    readonly id = input<string | undefined>();
    /**
     * An array of objects to display.
     * @group Props
     */
    readonly value = input<any[] | undefined>();
    /**
     * Number of items per page.
     * @group Props
     */
    readonly numVisible = input<number, unknown>(3, { transform: numberAttribute });
    /**
     * An array of options for responsive design.
     * @see {GalleriaResponsiveOptions}
     * @group Props
     */
    readonly responsiveOptions = input<GalleriaResponsiveOptions[] | undefined>();
    /**
     * Whether to display navigation buttons in item section.
     * @group Props
     */
    readonly showItemNavigators = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether to display navigation buttons in thumbnail container.
     * @group Props
     */
    readonly showThumbnailNavigators = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether to display navigation buttons on item hover.
     * @group Props
     */
    readonly showItemNavigatorsOnHover = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * When enabled, item is changed on indicator hover.
     * @group Props
     */
    readonly changeItemOnIndicatorHover = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Defines if scrolling would be infinite.
     * @group Props
     */
    readonly circular = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Items are displayed with a slideshow in autoPlay mode.
     * @group Props
     */
    readonly autoPlay = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * When enabled, autorun should stop by click.
     * @group Props
     */
    readonly shouldStopAutoplayByClick = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Time in milliseconds to scroll items.
     * @group Props
     */
    readonly transitionInterval = input<number, unknown>(4000, { transform: numberAttribute });
    /**
     * Whether to display thumbnail container.
     * @group Props
     */
    readonly showThumbnails = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Position of thumbnails.
     * @group Props
     */
    readonly thumbnailsPosition = input<'bottom' | 'top' | 'left' | 'right' | undefined>('bottom');
    /**
     * Height of the viewport in vertical thumbnail.
     * @group Props
     */
    readonly verticalThumbnailViewPortHeight = input<string>('300px');
    /**
     * Whether to display indicator container.
     * @group Props
     */
    readonly showIndicators = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * When enabled, indicator container is displayed on item container.
     * @group Props
     */
    readonly showIndicatorsOnItem = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Position of indicators.
     * @group Props
     */
    readonly indicatorsPosition = input<'bottom' | 'top' | 'left' | 'right' | undefined>('bottom');
    /**
     * Base zIndex value to use in layering.
     * @group Props
     */
    readonly baseZIndex = input<number, unknown>(0, { transform: numberAttribute });
    /**
     * Style class of the mask on fullscreen mode.
     * @group Props
     */
    readonly maskClass = input<string | undefined>();
    /**
     * Style class of the component on fullscreen mode. Otherwise, the 'class' property can be used.
     * @group Props
     */
    readonly containerClass = input<string | undefined>();
    /**
     * Inline style of the component on fullscreen mode. Otherwise, the 'style' property can be used.
     * @group Props
     */
    readonly containerStyle = input<{ [klass: string]: any } | null | undefined>();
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
     * The mask motion options.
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
     * Specifies the visibility of the mask on fullscreen mode.
     * Emits its new value on visibility change.
     * @group Props
     */
    readonly visible = model<boolean>(false);

    renderMask = linkedSignal<boolean, boolean>({
        source: this.visible,
        computation: (visible, previous) => visible || (previous?.value ?? false)
    });
    renderContent = linkedSignal<boolean, boolean>({
        source: this.visible,
        computation: (visible, previous) => visible || (previous?.value ?? false)
    });

    readonly container = viewChild<ElementRef>('container');

    /**
     * Custom header template.
     * @group Templates
     */
    readonly headerTemplate = contentChild<TemplateRef<void>>('header', { descendants: false });
    headerFacet = computed<TemplateRef<void> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'header')
                .at(-1)?.template
    );

    /**
     * Custom footer template.
     * @group Templates
     */
    readonly footerTemplate = contentChild<TemplateRef<void>>('footer', { descendants: false });
    footerFacet = computed<TemplateRef<void> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'footer')
                .at(-1)?.template
    );

    /**
     * Custom indicator template.
     * @group Templates
     */
    readonly indicatorTemplate = contentChild<TemplateRef<GalleriaIndicatorTemplateContext>>('indicator', { descendants: false });
    indicatorFacet = computed<TemplateRef<GalleriaIndicatorTemplateContext> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'indicator')
                .at(-1)?.template
    );

    /**
     * Custom caption template.
     * @group Templates
     */
    readonly captionTemplate = contentChild<TemplateRef<GalleriaCaptionTemplateContext>>('caption', { descendants: false });
    captionFacet = computed<TemplateRef<GalleriaCaptionTemplateContext> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'caption')
                .at(-1)?.template
    );

    /**
     * Custom close icon template.
     * @group Templates
     */
    readonly _closeIconTemplate = contentChild<TemplateRef<void>>('closeicon', { descendants: false });
    closeIconTemplate = computed<TemplateRef<void> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'closeicon')
                .at(-1)?.template
    );

    /**
     * Custom previous thumbnail icon template.
     * @group Templates
     */
    readonly _previousThumbnailIconTemplate = contentChild<TemplateRef<void>>('previousthumbnailicon', { descendants: false });
    previousThumbnailIconTemplate = computed<TemplateRef<void> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'previousthumbnailicon')
                .at(-1)?.template
    );

    /**
     * Custom next thumbnail icon template.
     * @group Templates
     */
    readonly _nextThumbnailIconTemplate = contentChild<TemplateRef<void>>('nextthumbnailicon', { descendants: false });
    nextThumbnailIconTemplate = computed<TemplateRef<void> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'nextthumbnailicon')
                .at(-1)?.template
    );

    /**
     * Custom item previous icon template.
     * @group Templates
     */
    readonly _itemPreviousIconTemplate = contentChild<TemplateRef<void>>('itempreviousicon', { descendants: false });
    itemPreviousIconTemplate = computed<TemplateRef<void> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'itempreviousicon')
                .at(-1)?.template
    );

    /**
     * Custom item next icon template.
     * @group Templates
     */
    readonly _itemNextIconTemplate = contentChild<TemplateRef<void>>('itemnexticon', { descendants: false });
    itemNextIconTemplate = computed<TemplateRef<void> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'itemnexticon')
                .at(-1)?.template
    );

    /**
     * Custom item template.
     * @group Templates
     */
    readonly _itemTemplate = contentChild<TemplateRef<GalleriaItemTemplateContext>>('item', { descendants: false });
    itemTemplate = computed<TemplateRef<GalleriaItemTemplateContext> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'item')
                .at(-1)?.template
    );

    /**
     * Custom thumbnail template.
     * @group Templates
     */
    readonly _thumbnailTemplate = contentChild<TemplateRef<GalleriaThumbnailTemplateContext>>('thumbnail', { descendants: false });
    thumbnailTemplate = computed<TemplateRef<GalleriaThumbnailTemplateContext> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'thumbnail')
                .at(-1)?.template
    );

    maskVisible = linkedSignal<boolean>(() => this.visible());

    numVisibleLimit = computed(() => {
        const value = this.value();

        return value && value.length < this.numVisible() ? value.length : 0;
    });

    _componentStyle = inject(GalleriaStyle);

    mask = signal<HTMLElement | undefined>(undefined);

    readonly templates = contentChildren(PrimeTemplate);

    onMaskHide(event?: MouseEvent) {
        if (!event || event.target === event.currentTarget) {
            this.visible.set(false);
        }
    }

    onActiveItemChange(index: number) {
        if (this.activeIndex() !== index) {
            this.activeIndex.set(index);
        }
    }

    onBeforeEnter(event: MotionEvent) {
        this.mask.set(<HTMLElement>event.element?.parentElement);
        this.enableModality();
        setTimeout(() => {
            const focusTarget = findSingle(this.container()?.nativeElement, '[data-pc-section="closebutton"]');
            if (focusTarget) focus(focusTarget as HTMLElement);
        }, 25);
    }

    onBeforeLeave() {
        if (this.mask()) {
            this.maskVisible.set(false);
        }
    }

    onAfterLeave() {
        this.disableModality();
        this.renderContent.set(false);
    }

    onMaskAfterLeave() {
        if (!this.renderContent()) {
            this.renderMask.set(false);
        }
    }

    enableModality() {
        //@ts-ignore
        blockBodyScroll();
        if (this.mask()) {
            ZIndexUtils.set('modal', this.mask(), this.baseZIndex() || this.config.zIndex.modal);
        }
    }

    disableModality() {
        //@ts-ignore
        unblockBodyScroll();
        if (this.mask()) {
            ZIndexUtils.clear(this.mask());
        }
    }

    onDestroy() {
        if (this.fullScreen()) {
            removeClass(this.document.body, 'p-overflow-hidden');
        }

        if (this.mask()) {
            this.disableModality();
        }
    }
}

@Component({
    selector: 'div[pGalleriaContent]',
    standalone: false,
    template: `
        @if (value() && value().length > 0) {
            @if (galleria.fullScreen()) {
                <button type="button" [pBind]="getPTOptions('closeButton')" [class]="cx('closeButton')" (click)="maskHide.emit()" [attr.aria-label]="closeAriaLabel()">
                    @if (!galleria.closeIconTemplate() && !galleria._closeIconTemplate()) {
                        <svg data-p-icon="times" [pBind]="getPTOptions('closeIcon')" [class]="cx('closeIcon')" />
                    }
                    <ng-template *ngTemplateOutlet="galleria.closeIconTemplate() || galleria._closeIconTemplate()"></ng-template>
                </button>
            }
            @if (galleria.templates() && (galleria.headerFacet() || galleria.headerTemplate())) {
                <div pGalleriaItemSlot [unstyled]="unstyled()" type="header" [templates]="galleria.templates()" [pBind]="getPTOptions('header')" [class]="cx('header')"></div>
            }
            <div [pBind]="getPTOptions('content')" [class]="cx('content')" [attr.aria-live]="galleria.autoPlay() ? 'polite' : 'off'">
                <div
                    pGalleriaItem
                    [id]="id"
                    [value]="value()"
                    [activeIndex]="activeIndex()"
                    [circular]="galleria.circular()"
                    [templates]="galleria.templates()"
                    (onActiveIndexChange)="onActiveIndexChange($event)"
                    [showIndicators]="galleria.showIndicators()"
                    [changeItemOnIndicatorHover]="galleria.changeItemOnIndicatorHover()"
                    [indicatorFacet]="galleria.indicatorFacet()"
                    [captionFacet]="galleria.captionFacet()"
                    [showItemNavigators]="galleria.showItemNavigators()"
                    [autoPlay]="galleria.autoPlay()"
                    [slideShowActive]="slideShowActive()"
                    (startSlideShow)="startSlideShow()"
                    (stopSlideShow)="stopSlideShow()"
                    [pt]="pt()"
                    [unstyled]="unstyled()"
                    [class]="cx('itemsContainer')"
                ></div>
                @if (galleria.showThumbnails()) {
                    <div
                        pGalleriaThumbnails
                        [containerId]="id"
                        [value]="value()"
                        (onActiveIndexChange)="onActiveIndexChange($event)"
                        [activeIndex]="activeIndex()"
                        [templates]="galleria.templates()"
                        [numVisible]="numVisible()"
                        [responsiveOptions]="galleria.responsiveOptions()"
                        [circular]="galleria.circular()"
                        [isVertical]="isVertical()"
                        [contentHeight]="galleria.verticalThumbnailViewPortHeight()"
                        [showThumbnailNavigators]="galleria.showThumbnailNavigators()"
                        [slideShowActive]="slideShowActive()"
                        (stopSlideShow)="stopSlideShow()"
                        [pt]="pt()"
                        [unstyled]="unstyled()"
                    ></div>
                }
            </div>
            @if (shouldRenderFooter()) {
                <div pGalleriaItemSlot [pBind]="getPTOptions('footer')" [class]="cx('footer')" type="footer" [templates]="galleria.templates()" [unstyled]="unstyled()"></div>
            }
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [GalleriaStyle],
    host: {
        '[attr.id]': 'id',
        '[attr.role]': '"region"',
        '[style]': '!galleria.fullScreen() ? galleria.containerStyle() : {}',
        '[class]': "cn(cx('root'), galleria.containerClass())"
    },
    hostDirectives: [Bind]
})
export class GalleriaContent extends BaseComponent<GalleriaPassThrough> {
    galleria = inject(Galleria);

    hostName: string = 'Galleria';

    bindDirectiveInstance = inject(Bind, { self: true });

    readonly activeIndex = model<number>(0);

    readonly value = input<any[]>([]);

    readonly numVisible = input<number | undefined, unknown>(undefined, { transform: numberAttribute });

    readonly maskHide = output<boolean>();

    readonly activeItemChange = output<number>();

    _componentStyle = inject(GalleriaStyle);

    id = this.galleria.id() || uuid('pn_id_');

    slideShowActive = signal<boolean>(true);

    interval = signal<any>(undefined);

    constructor() {
        super();

        afterEveryRender(() => {
            this.bindDirectiveInstance.setAttrs(this.getPTOptions('root'));
        });
    }

    shouldRenderFooter = computed(() => {
        const templates = this.galleria.templates();
        return (this.galleria.footerFacet() && templates && templates.length > 0) || this.galleria.footerTemplate();
    });

    startSlideShow() {
        if (isPlatformBrowser(this.galleria.platformId)) {
            this.interval.set(
                setInterval(() => {
                    let activeIndex = this.galleria.circular() && this.value().length - 1 === this.activeIndex() ? 0 : this.activeIndex() + 1;
                    this.onActiveIndexChange(activeIndex);
                    this.activeIndex.set(activeIndex);
                }, this.galleria.transitionInterval())
            );

            this.slideShowActive.set(true);
        }
    }

    stopSlideShow() {
        if (this.galleria.autoPlay() && !this.galleria.shouldStopAutoplayByClick()) {
            return;
        }

        if (this.interval()) {
            clearInterval(this.interval());
        }

        this.slideShowActive.set(false);
    }

    getPositionClass(preClassName: string, position: string) {
        const positions = ['top', 'left', 'bottom', 'right'];
        const pos = positions.find((item) => item === position);

        return pos ? `${preClassName}-${pos}` : '';
    }

    isVertical = computed(() => this.galleria.thumbnailsPosition() === 'left' || this.galleria.thumbnailsPosition() === 'right');

    onActiveIndexChange(index: number) {
        if (this.activeIndex() !== index) {
            this.activeIndex.set(index);
            this.activeItemChange.emit(this.activeIndex());
        }
    }

    closeAriaLabel() {
        return this.config.translation.aria ? this.config.translation.aria.close : undefined;
    }

    getPTOptions(key: string) {
        return this.ptm(key, {
            context: {
                pt: this.pt(),
                unstyled: this.unstyled()
            }
        });
    }

    onDestroy() {
        if (this.interval()) {
            clearInterval(this.interval());
        }
    }
}

@Component({
    selector: 'div[pGalleriaItemSlot]',
    standalone: false,
    template: `
        @if (shouldRender()) {
            <ng-container *ngTemplateOutlet="contentTemplate(); context: context()"></ng-container>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class GalleriaItemSlot extends BaseComponent<GalleriaPassThrough> {
    hostName: string = 'Galleria';

    readonly templates = input<readonly PrimeTemplate[] | undefined>();

    readonly index = input<number | undefined, unknown>(undefined, { transform: numberAttribute });

    readonly item = input<any>();

    shouldRender = computed(() => {
        const captionTemplate = this.galleria.captionTemplate();
        return (
            this.contentTemplate() ||
            this.galleria._itemTemplate() ||
            this.galleria.itemTemplate() ||
            captionTemplate ||
            captionTemplate ||
            this.galleria.captionFacet() ||
            this.galleria.thumbnailTemplate() ||
            this.galleria._thumbnailTemplate() ||
            this.galleria.footerTemplate()
        );
    });

    galleria: Galleria = inject(Galleria);

    getTemplateFromQueryList(type: string): TemplateRef<any> | undefined {
        return this.galleria.templates()?.find((item) => item.getType() === type)?.template;
    }

    readonly type = input<string | undefined>();

    contentTemplate = computed<TemplateRef<any> | undefined>(() => {
        const type = this.type();
        const template = this.templates()
            ?.filter((item) => item.getType() === type)
            .at(-1)?.template;

        if (template) {
            return template;
        }

        switch (type) {
            case 'header':
                return this.galleria.headerTemplate();
            case 'caption':
                return this.galleria.captionTemplate() || this.getTemplateFromQueryList('caption');
            case 'thumbnail':
                return this.galleria._thumbnailTemplate() || this.getTemplateFromQueryList('thumbnail');
            case 'indicator':
                return this.galleria.indicatorTemplate() || this.getTemplateFromQueryList('indicator');
            case 'footer':
                return this.galleria.footerTemplate() || this.getTemplateFromQueryList('footer');
            default:
                return this.galleria._itemTemplate() || this.getTemplateFromQueryList('item');
        }
    });

    context = computed<any>(() => ({ $implicit: this.type() === 'indicator' ? this.index() : this.item() }));
}

@Component({
    selector: 'div[pGalleriaItem]',
    standalone: false,
    template: `
        <div [pBind]="ptm('items')" [class]="cx('items')">
            @if (showItemNavigators()) {
                <button type="button" role="navigation" [pBind]="ptm('prevButton')" [class]="cx('prevButton')" (click)="navBackward($event)" data-pc-group-section="itemnavigator">
                    @if (!galleria.itemPreviousIconTemplate() && !galleria._itemPreviousIconTemplate()) {
                        <svg data-p-icon="chevron-left" [pBind]="ptm('prevIcon')" [class]="cx('prevIcon')" />
                    }
                    <ng-template *ngTemplateOutlet="galleria.itemPreviousIconTemplate() || galleria._itemPreviousIconTemplate()"></ng-template>
                </button>
            }
            <div
                pGalleriaItemSlot
                [pBind]="ptm('item')"
                [unstyled]="unstyled()"
                [class]="cx('item')"
                [item]="activeItem()"
                [templates]="templates()"
                [id]="id() + '_item_' + activeIndex()"
                role="group"
                [class]="cx('item')"
                [attr.aria-label]="ariaSlideNumber(activeIndex() + 1)"
                [attr.aria-roledescription]="ariaSlideLabel()"
            ></div>
            @if (showItemNavigators()) {
                <button type="button" [pBind]="ptm('nextButton')" [class]="cx('nextButton')" (click)="navForward($event)" role="navigation" data-pc-group-section="itemnavigator">
                    @if (!galleria.itemNextIconTemplate() && !galleria._itemNextIconTemplate()) {
                        <svg data-p-icon="chevron-right" [pBind]="ptm('nextIcon')" [class]="cx('nextIcon')" />
                    }
                    <ng-template *ngTemplateOutlet="galleria.itemNextIconTemplate() || galleria._itemNextIconTemplate()"></ng-template>
                </button>
            }
            @if (captionFacet() || galleria.captionTemplate()) {
                <div pGalleriaItemSlot [pBind]="ptm('caption')" [unstyled]="unstyled()" [class]="cx('caption')" type="caption" [item]="activeItem()" [templates]="templates()"></div>
            }
        </div>
        @if (showIndicators()) {
            <ul [pBind]="ptm('indicatorList')" [class]="cx('indicatorList')">
                @for (item of value(); track item; let index = $index) {
                    <li
                        [pBind]="getIndicatorPTOptions(index)"
                        tabindex="0"
                        (click)="onIndicatorClick(index)"
                        (mouseenter)="onIndicatorMouseEnter(index)"
                        (keydown)="onIndicatorKeyDown($event, index)"
                        [class]="cx('indicator', { index })"
                        [attr.aria-label]="ariaPageLabel(index + 1)"
                        [attr.aria-selected]="activeIndex() === index"
                        [attr.aria-controls]="id() + '_item_' + index"
                        [pBind]="ptm('indicator', getIndicatorPTOptions(index))"
                        [attr.data-p-active]="isIndicatorItemActive(index)"
                    >
                        @if (!indicatorFacet() && !galleria.indicatorTemplate()) {
                            <button type="button" tabIndex="-1" [pBind]="ptm('indicatorButton', getIndicatorPTOptions(index))" [class]="cx('indicatorButton')"></button>
                        }
                        @if (indicatorFacet() || galleria.indicatorTemplate()) {
                            <div pGalleriaItemSlot type="indicator" [index]="index" [templates]="templates()" [pBind]="ptm('item')" [unstyled]="unstyled()"></div>
                        }
                    </li>
                }
            </ul>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [GalleriaStyle],
    hostDirectives: [Bind]
})
export class GalleriaItem extends BaseComponent<GalleriaPassThrough> {
    galleria = inject(Galleria);

    hostName: string = 'Galleria';

    bindDirectiveInstance = inject(Bind, { self: true });

    constructor() {
        super();

        effect(() => {
            const autoPlay = this.autoPlay();

            untracked(() => {
                if (autoPlay) {
                    this.startSlideShow.emit(undefined);
                }

                if (autoPlay === false) {
                    this.stopTheSlideShow();
                }
            });
        });

        afterEveryRender(() => {
            this.bindDirectiveInstance.setAttrs(this.ptm('itemsContainer'));
        });
    }

    readonly id = input<string | undefined>();

    readonly circular = input<boolean, unknown>(false, { transform: booleanAttribute });

    readonly value = input<any[] | undefined>();

    readonly showItemNavigators = input<boolean, unknown>(false, { transform: booleanAttribute });

    readonly showIndicators = input<boolean, unknown>(true, { transform: booleanAttribute });

    readonly slideShowActive = input<boolean, unknown>(true, { transform: booleanAttribute });

    readonly changeItemOnIndicatorHover = input<boolean, unknown>(true, { transform: booleanAttribute });

    readonly autoPlay = input<boolean, unknown>(false, { transform: booleanAttribute });

    readonly templates = input<readonly PrimeTemplate[] | undefined>();

    readonly indicatorFacet = input<any>();

    readonly captionFacet = input<any>();

    readonly startSlideShow = output<Event | undefined>();

    readonly stopSlideShow = output<Event | undefined>();

    readonly onActiveIndexChange = output<number>();

    _componentStyle = inject(GalleriaStyle);

    readonly activeIndex = input<number>(0);

    activeItem = computed(() => {
        const value = this.value();

        return value && value[this.activeIndex()];
    });

    getIndicatorPTOptions(index: number) {
        return this.ptm('indicator', {
            context: {
                highlighted: this.activeIndex() === index
            }
        });
    }

    next() {
        let nextItemIndex = this.activeIndex() + 1;
        let activeIndex = this.circular() && (<any[]>this.value()).length - 1 === this.activeIndex() ? 0 : nextItemIndex;
        this.onActiveIndexChange.emit(activeIndex);
    }

    prev() {
        let prevItemIndex = this.activeIndex() !== 0 ? this.activeIndex() - 1 : 0;
        let activeIndex = this.circular() && this.activeIndex() === 0 ? (<any[]>this.value()).length - 1 : prevItemIndex;
        this.onActiveIndexChange.emit(activeIndex);
    }

    stopTheSlideShow() {
        if (this.slideShowActive() && this.stopSlideShow) {
            this.stopSlideShow.emit(undefined);
        }
    }

    navForward(e: MouseEvent) {
        this.stopTheSlideShow();
        this.next();

        if (e && e.cancelable) {
            e.stopPropagation();
            e.preventDefault();
        }
    }

    navBackward(e: MouseEvent) {
        this.stopTheSlideShow();
        this.prev();

        if (e && e.cancelable) {
            e.stopPropagation();
            e.preventDefault();
        }
    }

    onIndicatorClick(index: number) {
        this.stopTheSlideShow();
        this.onActiveIndexChange.emit(index);
    }

    onIndicatorMouseEnter(index: number) {
        if (this.changeItemOnIndicatorHover()) {
            this.stopTheSlideShow();
            this.onActiveIndexChange.emit(index);
        }
    }

    onIndicatorKeyDown(event, index: number) {
        switch (event.code) {
            case 'Enter':
            case 'Space':
                this.stopTheSlideShow();
                this.onActiveIndexChange.emit(index);
                event.preventDefault();
                break;

            case 'ArrowDown':
            case 'ArrowUp':
                event.preventDefault();
                break;

            default:
                break;
        }
    }

    isNavForwardDisabled = computed(() => !this.circular() && this.activeIndex() === (<any[]>this.value()).length - 1);

    isNavBackwardDisabled = computed(() => !this.circular() && this.activeIndex() === 0);

    isIndicatorItemActive(index: number) {
        return this.activeIndex() === index;
    }

    ariaSlideLabel() {
        return this.galleria.config.translation.aria ? this.galleria.config.translation.aria.slide : undefined;
    }

    ariaSlideNumber(value: any) {
        return this.galleria.config.translation.aria ? this.galleria.config.translation.aria.slideNumber?.replace(/{slideNumber}/g, value) : undefined;
    }

    ariaPageLabel(value: any) {
        return this.galleria.config.translation.aria ? this.galleria.config.translation.aria.pageLabel?.replace(/{page}/g, value) : undefined;
    }
}

@Component({
    selector: 'div[pGalleriaThumbnails]',
    standalone: false,
    template: `
        <div [pBind]="ptm('thumbnailContent')" [class]="cx('thumbnailContent')">
            @if (showThumbnailNavigators()) {
                <button type="button" [pBind]="ptm('thumbnailPrevButton')" [class]="cx('thumbnailPrevButton')" (click)="navBackward($event)" pRipple [attr.aria-label]="ariaPrevButtonLabel()" data-pc-group-section="thumbnailnavigator">
                    @if (!galleria.previousThumbnailIconTemplate() && !galleria._previousThumbnailIconTemplate()) {
                        @if (!isVertical()) {
                            <svg data-p-icon="chevron-left" [pBind]="ptm('thumbnailPrevIcon')" [class]="cx('thumbnailPrevIcon')" />
                        }
                        @if (isVertical()) {
                            <svg data-p-icon="chevron-up" [pBind]="ptm('thumbnailPrevIcon')" [class]="cx('thumbnailPrevIcon')" />
                        }
                    }
                    <ng-template *ngTemplateOutlet="galleria.previousThumbnailIconTemplate() || galleria._previousThumbnailIconTemplate()"></ng-template>
                </button>
            }
            <div [pBind]="ptm('thumbnailsViewport')" [class]="cx('thumbnailsViewport')" [ngStyle]="{ height: isVertical() ? contentHeight() : '' }">
                <div #itemsContainer [pBind]="ptm('thumbnailItems')" [class]="cx('thumbnailItems')" (transitionend)="onTransitionEnd()" (touchmove)="onTouchMove($event)" role="tablist">
                    @for (item of value(); track item; let index = $index) {
                        <div
                            [pBind]="ptm('thumbnailItem')"
                            [class]="cx('thumbnailItem', { index, activeIndex: activeIndex() })"
                            [attr.aria-selected]="activeIndex() === index"
                            [attr.aria-controls]="containerId() + '_item_' + index"
                            (keydown)="onThumbnailKeydown($event, index)"
                            [attr.data-p-active]="activeIndex() === index"
                        >
                            <div
                                [pBind]="ptm('thumbnail')"
                                [class]="cx('thumbnail')"
                                [attr.tabindex]="activeIndex() === index ? 0 : -1"
                                [attr.aria-current]="activeIndex() === index ? 'page' : undefined"
                                [attr.aria-label]="ariaPageLabel(index + 1)"
                                (click)="onItemClick(index)"
                                (touchend)="onItemClick(index)"
                                (keydown.enter)="onItemClick(index)"
                            >
                                <div pGalleriaItemSlot type="thumbnail" [pBind]="ptm('thumbnailItem')" [item]="item" [templates]="templates()" [unstyled]="unstyled()"></div>
                            </div>
                        </div>
                    }
                </div>
            </div>
            @if (showThumbnailNavigators()) {
                <button type="button" [pBind]="ptm('thumbnailNextButton')" [class]="cx('thumbnailNextButton')" (click)="navForward($event)" pRipple [attr.aria-label]="ariaNextButtonLabel()" data-pc-group-section="thumbnailnavigator">
                    @if (!galleria.nextThumbnailIconTemplate() && !galleria._nextThumbnailIconTemplate()) {
                        @if (!isVertical()) {
                            <svg data-p-icon="chevron-right" [pBind]="ptm('thumbnailNextIcon')" [class]="cx('thumbnailNextIcon')" />
                        }
                        @if (isVertical()) {
                            <svg data-p-icon="chevron-down" [pBind]="ptm('thumbnailNextIcon')" [class]="cx('thumbnailNextIcon')" />
                        }
                    }
                    <ng-template *ngTemplateOutlet="galleria.nextThumbnailIconTemplate() || galleria._nextThumbnailIconTemplate()"></ng-template>
                </button>
            }
        </div>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [GalleriaStyle],
    host: {
        '[class]': 'cx("thumbnails")'
    },
    hostDirectives: [Bind]
})
export class GalleriaThumbnails extends BaseComponent<GalleriaPassThrough> {
    galleria = inject(Galleria);

    hostName: string = 'Galleria';

    bindDirectiveInstance = inject(Bind, { self: true });

    constructor() {
        super();

        effect(() => {
            const d_numVisible = this.d_numVisible();
            const activeIndex = this.activeIndex();
            const itemsContainer = this.itemsContainer();

            untracked(() => {
                let totalShiftedItems = this.totalShiftedItems();

                if ((this._oldNumVisible() !== d_numVisible || this._oldactiveIndex() !== activeIndex) && itemsContainer) {
                    if (activeIndex <= this.getMedianItemIndex()) {
                        totalShiftedItems = 0;
                    } else if ((<any[]>this.value()).length - d_numVisible + this.getMedianItemIndex() < activeIndex) {
                        totalShiftedItems = d_numVisible - (<any[]>this.value()).length;
                    } else if ((<any[]>this.value()).length - d_numVisible < activeIndex && d_numVisible % 2 === 0) {
                        totalShiftedItems = activeIndex * -1 + this.getMedianItemIndex() + 1;
                    } else {
                        totalShiftedItems = activeIndex * -1 + this.getMedianItemIndex();
                    }

                    if (totalShiftedItems !== this.totalShiftedItems()) {
                        this.totalShiftedItems.set(totalShiftedItems);
                    }

                    if (itemsContainer && itemsContainer.nativeElement) {
                        itemsContainer.nativeElement.style.transform = this.isVertical() ? `translate3d(0, ${totalShiftedItems * (100 / d_numVisible)}%, 0)` : `translate3d(${totalShiftedItems * (100 / d_numVisible)}%, 0, 0)`;
                    }

                    if (this._oldactiveIndex() !== activeIndex) {
                        this.document.body.setAttribute('data-p-items-hidden', 'false');
                        !this.$unstyled() && removeClass(itemsContainer.nativeElement, 'p-items-hidden');
                        itemsContainer.nativeElement.style.transition = 'transform 500ms ease 0s';
                    }

                    this._oldactiveIndex.set(activeIndex);
                    this._oldNumVisible.set(d_numVisible);
                }
            });
        });

        afterNextRender(() => {
            this.calculatePosition();
        });

        afterEveryRender(() => {
            this.bindDirectiveInstance.setAttrs(this.ptm('thumbnails'));
        });
    }

    readonly containerId = input<string | undefined>();

    readonly value = input<any[] | undefined>();

    readonly isVertical = input<boolean, unknown>(false, { transform: booleanAttribute });

    readonly slideShowActive = input<boolean, unknown>(false, { transform: booleanAttribute });

    readonly circular = input<boolean, unknown>(false, { transform: booleanAttribute });

    readonly responsiveOptions = input<GalleriaResponsiveOptions[] | undefined>();

    readonly contentHeight = input<string>('300px');

    readonly showThumbnailNavigators = input(true);

    readonly templates = input<readonly PrimeTemplate[] | undefined>();

    readonly onActiveIndexChange = output<number>();

    readonly stopSlideShow = output<Event | undefined>();

    readonly itemsContainer = viewChild<ElementRef>('itemsContainer');

    readonly numVisible = input<number>(0);

    readonly activeIndex = model<number>(0);

    thumbnailsStyle = signal<HTMLStyleElement | null>(null);

    sortedResponsiveOptions = signal<GalleriaResponsiveOptions[] | null>(null);

    totalShiftedItems = signal<number>(0);

    documentResizeListener = signal<VoidListener>(undefined);

    d_numVisible = linkedSignal<number>(() => this.numVisible());

    _oldNumVisible = signal<number>(0);

    _oldactiveIndex = signal<number>(0);

    _componentStyle = inject(GalleriaStyle);

    onInit() {
        if (isPlatformBrowser(this.platformId)) {
            this.createStyle();

            if (this.responsiveOptions()) {
                this.bindDocumentListeners();
            }
        }
    }

    createStyle() {
        let thumbnailsStyle = this.thumbnailsStyle();
        if (!thumbnailsStyle) {
            thumbnailsStyle = this.document.createElement('style');
            this.thumbnailsStyle.set(thumbnailsStyle);
            setAttribute(thumbnailsStyle, 'nonce', this.galleria.config?.csp()?.nonce);
            this.document.body.appendChild(thumbnailsStyle);
        }

        let innerHTML = `
            #${this.containerId()} .p-galleria-thumbnail-item {
                flex: 1 0 ${100 / this.d_numVisible()}%
            }
        `;

        const responsiveOptions = this.responsiveOptions();
        if (responsiveOptions && !this.$unstyled()) {
            const sortedResponsiveOptions = [...responsiveOptions];
            sortedResponsiveOptions.sort((data1, data2) => {
                const value1 = data1.breakpoint;
                const value2 = data2.breakpoint;
                let result: number;

                if (value1 == null && value2 != null) result = -1;
                else if (value1 != null && value2 == null) result = 1;
                else if (value1 == null && value2 == null) result = 0;
                else if (typeof value1 === 'string' && typeof value2 === 'string') result = value1.localeCompare(value2, undefined, { numeric: true });
                else result = value1 < value2 ? -1 : value1 > value2 ? 1 : 0;

                return -1 * result;
            });

            this.sortedResponsiveOptions.set(sortedResponsiveOptions);

            for (let i = 0; i < sortedResponsiveOptions.length; i++) {
                let res = sortedResponsiveOptions[i];

                innerHTML += `
                    @media screen and (max-width: ${res.breakpoint}) {
                        #${this.containerId()} .p-galleria-thumbnail-item {
                            flex: 1 0 ${100 / res.numVisible}%
                        }
                    }
                `;
            }
        }

        thumbnailsStyle.innerHTML = innerHTML;
        setAttribute(thumbnailsStyle, 'nonce', this.galleria.config?.csp()?.nonce);
    }

    calculatePosition() {
        if (isPlatformBrowser(this.platformId)) {
            const sortedResponsiveOptions = this.sortedResponsiveOptions();
            if (this.itemsContainer() && sortedResponsiveOptions) {
                let windowWidth = window.innerWidth;
                let matchedResponsiveData = {
                    numVisible: this.numVisible()
                };

                for (let i = 0; i < sortedResponsiveOptions.length; i++) {
                    let res = sortedResponsiveOptions[i];

                    if (parseInt(res.breakpoint, 10) >= windowWidth) {
                        matchedResponsiveData = res;
                    }
                }

                if (this.d_numVisible() !== matchedResponsiveData.numVisible) {
                    this.d_numVisible.set(matchedResponsiveData.numVisible);
                }
            }
        }
    }

    navForward(e: TouchEvent | MouseEvent) {
        this.stopTheSlideShow();

        let nextItemIndex = this.activeIndex() + 1;
        if (nextItemIndex + this.totalShiftedItems() > this.getMedianItemIndex() && (-1 * this.totalShiftedItems() < this.getTotalPageNumber() - 1 || this.circular())) {
            this.step(-1);
        }

        let activeIndex = this.circular() && (<any[]>this.value()).length - 1 === this.activeIndex() ? 0 : nextItemIndex;
        this.onActiveIndexChange.emit(activeIndex);

        if (e.cancelable) {
            e.preventDefault();
        }
    }

    navBackward(e: TouchEvent | MouseEvent) {
        this.stopTheSlideShow();

        let prevItemIndex = this.activeIndex() !== 0 ? this.activeIndex() - 1 : 0;
        let diff = prevItemIndex + this.totalShiftedItems();
        if (this.d_numVisible() - diff - 1 > this.getMedianItemIndex() && (-1 * this.totalShiftedItems() !== 0 || this.circular())) {
            this.step(1);
        }

        let activeIndex = this.circular() && this.activeIndex() === 0 ? (<any[]>this.value()).length - 1 : prevItemIndex;
        this.onActiveIndexChange.emit(activeIndex);

        if (e.cancelable) {
            e.preventDefault();
        }
    }

    onItemClick(index: number) {
        this.stopTheSlideShow();

        let selectedItemIndex = index;
        if (selectedItemIndex !== this.activeIndex()) {
            const diff = selectedItemIndex + this.totalShiftedItems();
            let dir = 0;
            if (selectedItemIndex < this.activeIndex()) {
                dir = this.d_numVisible() - diff - 1 - this.getMedianItemIndex();
                if (dir > 0 && -1 * this.totalShiftedItems() !== 0) {
                    this.step(dir);
                }
            } else {
                dir = this.getMedianItemIndex() - diff;
                if (dir < 0 && -1 * this.totalShiftedItems() < this.getTotalPageNumber() - 1) {
                    this.step(dir);
                }
            }

            this.activeIndex.set(selectedItemIndex);
            this._oldactiveIndex.set(selectedItemIndex);
            this.onActiveIndexChange.emit(this.activeIndex());
        }
    }

    onThumbnailKeydown(event: KeyboardEvent, index: number) {
        if (event.code === 'Enter' || event.code === 'Space') {
            this.onItemClick(index);
            event.preventDefault();
        }

        switch (event.code) {
            case 'ArrowRight':
                this.onRightKey();
                break;

            case 'ArrowLeft':
                this.onLeftKey();
                break;

            case 'Home':
                this.onHomeKey();
                event.preventDefault();
                break;

            case 'End':
                this.onEndKey();
                event.preventDefault();
                break;

            case 'ArrowUp':
            case 'ArrowDown':
                event.preventDefault();
                break;

            case 'Tab':
                this.onTabKey();
                break;

            default:
                break;
        }
    }

    onRightKey() {
        const indicators = find(this.itemsContainer()?.nativeElement, '[data-pc-section="thumbnailitem"]');
        const activeIndex = this.findFocusedIndicatorIndex();

        this.changedFocusedIndicator(activeIndex, activeIndex + 1 === indicators.length ? indicators.length - 1 : activeIndex + 1);
    }

    onLeftKey() {
        const activeIndex = this.findFocusedIndicatorIndex();

        this.changedFocusedIndicator(activeIndex, activeIndex - 1 <= 0 ? 0 : activeIndex - 1);
    }

    onHomeKey() {
        const activeIndex = this.findFocusedIndicatorIndex();

        this.changedFocusedIndicator(activeIndex, 0);
    }

    onEndKey() {
        const indicators = find(this.itemsContainer()?.nativeElement, '[data-pc-section="thumbnailitem"]');
        const activeIndex = this.findFocusedIndicatorIndex();

        this.changedFocusedIndicator(activeIndex, indicators.length - 1);
    }

    onTabKey() {
        const itemsContainer = this.itemsContainer();
        const indicators = <any>[...find(itemsContainer?.nativeElement, '[data-pc-section="thumbnailitem"]')];
        const highlightedIndex = indicators.findIndex((ind: any) => getAttribute(ind, 'data-p-active') === true);

        const activeIndicator = <any>findSingle(itemsContainer?.nativeElement, '[tabindex="0"]');

        const activeIndex = indicators.findIndex((ind: any) => ind === activeIndicator?.parentElement);

        indicators[activeIndex].children[0].tabIndex = '-1';
        indicators[highlightedIndex].children[0].tabIndex = '0';
    }

    findFocusedIndicatorIndex() {
        const itemsContainer = this.itemsContainer();
        const indicators = [...find(itemsContainer?.nativeElement, '[data-pc-section="thumbnailitem"]')];
        const activeIndicator = findSingle(itemsContainer?.nativeElement, '[data-pc-section="thumbnailitem"] > [tabindex="0"]');

        return indicators.findIndex((ind) => ind === activeIndicator?.parentElement);
    }

    changedFocusedIndicator(prevInd: number, nextInd: number) {
        const indicators = <any>find(this.itemsContainer()?.nativeElement, '[data-pc-section="thumbnailitem"]');

        indicators[prevInd].children[0].tabIndex = '-1';
        indicators[nextInd].children[0].tabIndex = '0';
        indicators[nextInd].children[0].focus();
    }

    step(dir: number) {
        let totalShiftedItems = this.totalShiftedItems() + dir;

        if (dir < 0 && -1 * totalShiftedItems + this.d_numVisible() > (<any[]>this.value()).length - 1) {
            totalShiftedItems = this.d_numVisible() - (<any[]>this.value()).length;
        } else if (dir > 0 && totalShiftedItems > 0) {
            totalShiftedItems = 0;
        }

        if (this.circular()) {
            if (dir < 0 && (<any[]>this.value()).length - 1 === this.activeIndex()) {
                totalShiftedItems = 0;
            } else if (dir > 0 && this.activeIndex() === 0) {
                totalShiftedItems = this.d_numVisible() - (<any[]>this.value()).length;
            }
        }

        const itemsContainer = this.itemsContainer();
        if (itemsContainer) {
            this.document.body.setAttribute('data-p-items-hidden', 'false');
            !this.$unstyled() && removeClass(itemsContainer.nativeElement, 'p-items-hidden');
            itemsContainer.nativeElement.style.transform = this.isVertical() ? `translate3d(0, ${totalShiftedItems * (100 / this.d_numVisible())}%, 0)` : `translate3d(${totalShiftedItems * (100 / this.d_numVisible())}%, 0, 0)`;
            itemsContainer.nativeElement.style.transition = 'transform 500ms ease 0s';
        }

        this.totalShiftedItems.set(totalShiftedItems);
    }

    stopTheSlideShow() {
        if (this.slideShowActive() && this.stopSlideShow) {
            this.stopSlideShow.emit(undefined);
        }
    }

    getTotalPageNumber = computed(() => ((<any[]>this.value()).length > this.d_numVisible() ? (<any[]>this.value()).length - this.d_numVisible() + 1 : 0));

    getMedianItemIndex = computed(() => {
        let index = Math.floor(this.d_numVisible() / 2);

        return this.d_numVisible() % 2 ? index : index - 1;
    });

    onTransitionEnd() {
        const itemsContainer = this.itemsContainer();
        if (itemsContainer && itemsContainer.nativeElement) {
            this.document.body.setAttribute('data-p-items-hidden', 'true');
            !this.$unstyled() && addClass(itemsContainer.nativeElement, 'p-items-hidden');
            itemsContainer.nativeElement.style.transition = '';
        }
    }

    onTouchMove(e: TouchEvent) {
        if (e.cancelable) {
            e.preventDefault();
        }
    }

    isNavBackwardDisabled = computed(() => (!this.circular() && this.activeIndex() === 0) || (<any[]>this.value()).length <= this.d_numVisible());

    isNavForwardDisabled = computed(() => (!this.circular() && this.activeIndex() === (<any[]>this.value()).length - 1) || (<any[]>this.value()).length <= this.d_numVisible());

    firstItemAciveIndex = computed(() => this.totalShiftedItems() * -1);

    lastItemActiveIndex = computed(() => this.firstItemAciveIndex() + this.d_numVisible() - 1);

    isItemActive(index: number) {
        return this.firstItemAciveIndex() <= index && this.lastItemActiveIndex() >= index;
    }

    bindDocumentListeners() {
        if (isPlatformBrowser(this.platformId)) {
            const window = this.document.defaultView || 'window';
            this.documentResizeListener.set(
                this.renderer.listen(window, 'resize', () => {
                    this.calculatePosition();
                })
            );
        }
    }

    unbindDocumentListeners() {
        const documentResizeListener = this.documentResizeListener();
        if (documentResizeListener) {
            documentResizeListener();
            this.documentResizeListener.set(null);
        }
    }

    onDestroy() {
        if (this.responsiveOptions()) {
            this.unbindDocumentListeners();
        }

        const thumbnailsStyle = this.thumbnailsStyle();
        if (thumbnailsStyle) {
            thumbnailsStyle.parentNode?.removeChild(thumbnailsStyle);
        }
    }

    ariaPrevButtonLabel() {
        return this.galleria.config.translation.aria ? this.galleria.config.translation.aria.prevPageLabel : undefined;
    }

    ariaNextButtonLabel() {
        return this.galleria.config.translation.aria ? this.galleria.config.translation.aria.nextPageLabel : undefined;
    }

    ariaPageLabel(value: any) {
        return this.galleria.config.translation.aria ? this.galleria.config.translation.aria.pageLabel?.replace(/{page}/g, value) : undefined;
    }
}

@NgModule({
    imports: [CommonModule, SharedModule, Ripple, TimesIcon, ChevronRightIcon, ChevronUpIcon, ChevronDownIcon, ChevronLeftIcon, FocusTrap, BindModule, MotionModule],
    exports: [CommonModule, Galleria, GalleriaContent, GalleriaItemSlot, GalleriaItem, GalleriaThumbnails, SharedModule],
    declarations: [Galleria, GalleriaContent, GalleriaItemSlot, GalleriaItem, GalleriaThumbnails]
})
export class GalleriaModule {}
