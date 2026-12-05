import { CommonModule } from '@angular/common';
import { afterEveryRender, ChangeDetectionStrategy, Component, ComponentRef, inject, NgModule, signal, Type, ViewEncapsulation, viewChild } from '@angular/core';
import { uuid } from '@openng/optimus-ui-utils';
import { SharedModule, TranslationKeys } from '@openng/optimus-ui/api';
import { BaseComponent, PARENT_INSTANCE } from '@openng/optimus-ui/basecomponent';
import { Bind, BindModule } from '@openng/optimus-ui/bind';
import { Dialog, DialogPassThrough } from '@openng/optimus-ui/dialog';
import { Nullable } from '@openng/optimus-ui/ts-helpers';
import { DynamicDialogConfig } from './dynamicdialog-config';
import { DynamicDialogRef } from './dynamicdialog-ref';
import { DynamicDialogContent } from './dynamicdialogcontent';
import { DynamicDialogStyle } from './style/dynamicdialogstyle';

@Component({
    selector: 'p-dynamicDialog, p-dynamicdialog, p-dynamic-dialog',
    imports: [CommonModule, SharedModule, DynamicDialogContent, Dialog, BindModule],
    template: `
        <p-dialog
            [(visible)]="visible"
            [header]="ddconfig?.header"
            [draggable]="ddconfig?.draggable !== false"
            [resizable]="ddconfig?.resizable !== false"
            [contentStyle]="ddconfig?.contentStyle"
            [modal]="ddconfig?.modal !== false"
            [closeOnEscape]="ddconfig?.closeOnEscape !== false"
            [dismissableMask]="ddconfig?.dismissableMask"
            [rtl]="ddconfig?.rtl"
            [closable]="closable"
            [breakpoints]="breakpoints"
            [styleClass]="ddconfig?.styleClass"
            [maskStyleClass]="ddconfig?.maskStyleClass"
            [showHeader]="ddconfig?.showHeader !== false"
            [autoZIndex]="ddconfig?.autoZIndex !== false"
            [baseZIndex]="ddconfig?.baseZIndex || 0"
            [minX]="minX"
            [minY]="minY"
            [focusOnShow]="ddconfig?.focusOnShow !== false"
            [maximizable]="maximizable"
            [keepInViewport]="keepInViewport"
            [focusTrap]="ddconfig?.focusTrap !== false"
            [transitionOptions]="ddconfig?.transitionOptions || '150ms cubic-bezier(0, 0, 0.2, 1)'"
            [closeAriaLabel]="ddconfig?.closeAriaLabel || defaultCloseAriaLabel"
            [ariaLabelledBy]="ddconfig?.ariaLabelledBy"
            [minimizeIcon]="minimizeIcon"
            [maximizeIcon]="maximizeIcon"
            [closeButtonProps]="{ severity: 'secondary', variant: 'text', rounded: true }"
            [maximizeButtonProps]="{ severity: 'secondary', variant: 'text', rounded: true }"
            [style]="dialogStyle"
            [position]="position"
            (onHide)="onDialogHide($event)"
            (onMaximize)="onDialogMaximize($event)"
            (onResizeInit)="onDialogResizeInit($event)"
            (onResizeEnd)="onDialogResizeEnd($event)"
            (onDragEnd)="onDialogDragEnd($event)"
            (visibleChange)="onVisibleChange($event)"
            [pt]="ddconfig.pt"
            appendTo="self"
            hostName="DynamicDialog"
            [unstyled]="isUnstyled"
        >
            @if (headerTemplate) {
                <ng-template #header>
                    <ng-container *ngComponentOutlet="headerTemplate"></ng-container>
                </ng-template>
            }
            @if (contentTemplate) {
                <ng-template #content>
                    <ng-container *ngComponentOutlet="contentTemplate"></ng-container>
                </ng-template>
            }
            @if (footerTemplate) {
                <ng-template #footer>
                    <ng-container *ngComponentOutlet="footerTemplate"></ng-container>
                </ng-template>
            }
            @if (closeIconTemplate) {
                <ng-template #closeicon>
                    <ng-container *ngComponentOutlet="closeIconTemplate"></ng-container>
                </ng-template>
            }
            @if (maximizeIconTemplate) {
                <ng-template #maximizeicon>
                    <ng-container *ngComponentOutlet="maximizeIconTemplate"></ng-container>
                </ng-template>
            }
            @if (minimizeIconTemplate) {
                <ng-template #minimizeicon>
                    <ng-container *ngComponentOutlet="minimizeIconTemplate"></ng-container>
                </ng-template>
            }

            @if (!contentTemplate) {
                <ng-template pDynamicDialogContent></ng-template>
            }
            @if (ddconfig.footer && !footerTemplate) {
                <div>{{ ddconfig.footer }}</div>
            }
        </p-dialog>
    `,
    changeDetection: ChangeDetectionStrategy.Eager,
    encapsulation: ViewEncapsulation.None,
    providers: [DynamicDialogStyle, { provide: PARENT_INSTANCE, useExisting: DynamicDialog }],
    hostDirectives: [Bind]
})
export class DynamicDialog extends BaseComponent<DialogPassThrough> {
    ddconfig = inject(DynamicDialogConfig);
    private dialogRef = inject(DynamicDialogRef);

    componentName = 'Dialog';

    _componentStyle = inject(DynamicDialogStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    constructor() {
        super();

        afterEveryRender(() => {
            this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
        });
    }

    visible = signal<boolean>(true);

    componentRef = signal<Nullable<ComponentRef<any>> | undefined>(undefined);

    id: string = uuid('pn_id_');

    readonly insertionPoint = viewChild(DynamicDialogContent);

    childComponentType: Nullable<Type<any>>;

    inputValues: Record<string, any>;

    get minX(): number {
        return this.ddconfig.minX ? this.ddconfig.minX : 0;
    }

    get minY(): number {
        return this.ddconfig.minY ? this.ddconfig.minY : 0;
    }

    get keepInViewport(): boolean {
        return this.ddconfig.keepInViewport!;
    }

    get maximizable(): boolean {
        return this.ddconfig.maximizable!;
    }

    get maximizeIcon(): string {
        return this.ddconfig.maximizeIcon!;
    }

    get minimizeIcon(): string {
        return this.ddconfig.minimizeIcon!;
    }

    get closable() {
        return this.ddconfig.closable!;
    }

    get position(): string {
        return this.ddconfig.position!;
    }

    get defaultCloseAriaLabel(): string {
        return this.config.getTranslation(TranslationKeys.ARIA)['close'];
    }

    get breakpoints() {
        return this.ddconfig.breakpoints;
    }

    get footerTemplate() {
        return this.ddconfig?.templates?.footer;
    }

    get headerTemplate() {
        return this.ddconfig?.templates?.header;
    }

    get contentTemplate() {
        return this.ddconfig?.templates?.content;
    }

    get minimizeIconTemplate(): any {
        return this.ddconfig?.templates?.minimizeicon;
    }

    get maximizeIconTemplate(): any {
        return this.ddconfig?.templates?.maximizeicon;
    }

    get closeIconTemplate() {
        return this.ddconfig?.templates?.closeicon;
    }

    get dialogStyle() {
        return {
            ...(this.ddconfig?.style || {}),
            ...(this.ddconfig?.width && { width: this.ddconfig.width }),
            ...(this.ddconfig?.height && { height: this.ddconfig.height })
        };
    }

    get header() {
        return this.ddconfig.header;
    }

    get data() {
        return this.ddconfig.data;
    }

    get dialogId() {
        return this.$attrSelector;
    }

    get isUnstyled() {
        return this.ddconfig.unstyled || this.$unstyled();
    }

    maximized = signal<boolean | undefined>(undefined);

    dragging = signal<boolean | undefined>(undefined);

    resizing = signal<boolean | undefined>(undefined);

    ariaLabelledBy = signal<string | undefined | null>(undefined);

    styleElement = signal<any>(undefined);

    lastPageX = signal<number | undefined>(undefined);

    lastPageY = signal<number | undefined>(undefined);

    maskClickListener = signal<any>(undefined);

    documentDragListener = signal<any>(undefined);

    documentDragEndListener = signal<any>(undefined);

    documentResizeListener = signal<any>(undefined);

    documentResizeEndListener = signal<any>(undefined);

    documentEscapeListener = signal<any>(undefined);

    onVisibleChange(visible: boolean) {
        if (!visible) {
            this.dialogRef.close();
        }
    }

    onAfterViewInit() {
        this.loadChildComponent(this.childComponentType!);
        this.ariaLabelledBy.set(this.getAriaLabelledBy());
        this.cd.detectChanges();
    }

    getAriaLabelledBy() {
        const { header, showHeader, ariaLabelledBy } = this.ddconfig;

        if (ariaLabelledBy) {
            return ariaLabelledBy;
        }

        if (header === null || showHeader === false) {
            return null;
        }
        return uuid('pn_id_') + '_header';
    }

    loadChildComponent(componentType: Type<any>) {
        let viewContainerRef = this.insertionPoint()?.viewContainerRef;
        viewContainerRef?.clear();

        const environmentInjector = this.ddconfig.environmentInjector;
        this.componentRef.set(environmentInjector ? viewContainerRef?.createComponent(componentType, { environmentInjector }) : viewContainerRef?.createComponent(componentType));

        if (this.inputValues && this.componentRef()) {
            Object.entries(this.inputValues).forEach(([key, value]) => {
                this.componentRef()!.setInput(key, value);
            });
        }

        this.dialogRef.onChildComponentLoaded.next(this.componentRef()!.instance);
    }

    onDialogHide(event: any) {
        this.dialogRef.destroy();
    }

    onDialogMaximize(event: any) {
        this.maximized.set(event.maximized);
        this.dialogRef.maximize(event);
    }

    onDialogResizeInit(event: MouseEvent) {
        this.resizing.set(true);
        this.dialogRef.resizeInit(event);
    }

    onDialogResizeEnd(event: MouseEvent) {
        this.resizing.set(false);
        this.dialogRef.resizeEnd(event);
    }

    onDialogDragEnd(event: DragEvent) {
        this.dragging.set(false);
        this.dialogRef.dragEnd(event);
    }

    close() {
        this.visible.set(false);
        this.cd.markForCheck();
    }

    hide() {
        if (this.dialogRef) {
            this.dialogRef.close();
        }
    }

    get _parent() {
        const domElements = Array.from(this.document.getElementsByClassName('p-dialog'));
        if (domElements.length > 1) {
            return domElements.pop();
        }
    }

    get parentContent() {
        const domElements = Array.from(this.document.getElementsByClassName('p-dialog'));
        if (domElements.length > 0) {
            const contentElements = domElements[domElements.length - 1].querySelector('.p-dialog-content');
            if (contentElements) return Array.isArray(contentElements) ? contentElements[0] : contentElements;
        }
    }

    container = signal<any>(undefined);

    wrapper: any;

    unbindGlobalListeners() {
        this.unbindDocumentEscapeListener();
        this.unbindDocumentResizeListeners();
        this.unbindDocumentDragListener();
        this.unbindDocumentDragEndListener();
    }

    onAnimationStart(event: any) {
        if (event.toState === 'visible') {
            // If parent dialog exists, unbind its listeners first
            if (this._parent) {
                this.unbindGlobalListeners();
            }
            if (this.ddconfig.modal) {
                this.enableModality();
            }
        }
    }

    onAnimationEnd(event: any) {
        if (event.toState === 'void') {
            this.onContainerDestroy();
            this.dialogRef.destroy();
        }
    }

    onContainerDestroy() {
        this.unbindGlobalListeners();
        if (this.ddconfig.modal) {
            this.disableModality();
        }
        this.container.set(null);
    }

    bindDocumentDragListener() {
        if (!this.documentDragListener()) {
            this.documentDragListener.set(
                this.renderer.listen(this.document.defaultView, 'mousemove', (event) => {
                    this.onDrag(event);
                })
            );
        }
    }

    bindDocumentDragEndListener() {
        if (!this.documentDragEndListener()) {
            this.documentDragEndListener.set(
                this.renderer.listen(this.document.defaultView, 'mouseup', (event) => {
                    this.endDrag(event);
                })
            );
        }
    }

    unbindDocumentDragEndListener() {
        if (this.documentDragEndListener()) {
            this.documentDragEndListener()?.();
            this.documentDragEndListener.set(null);
        }
    }

    unbindDocumentDragListener() {
        if (this.documentDragListener()) {
            this.documentDragListener()?.();
            this.documentDragListener.set(null);
        }
    }

    initDrag(event: MouseEvent) {
        // Don't initialize drag when clicking on header icons
        if (event.target instanceof HTMLElement) {
            const target = event.target;
            if (target.closest('.p-dialog-header-icon') || target.closest('.p-dialog-header-icons')) {
                return;
            }
        }

        this.dragging.set(true);
        this.lastPageX.set(event.pageX);
        this.lastPageY.set(event.pageY);
        this.dialogRef.dragStart(event);
        this.bindDocumentDragListener();
        this.bindDocumentDragEndListener();
        // Handled by Dialog component
    }

    onDrag(event: MouseEvent) {
        if (this.dragging()) {
            this.lastPageX.set(event.pageX);
            this.lastPageY.set(event.pageY);

            if (this.ddconfig.keepInViewport && this.container()) {
                this.container().style.position = 'fixed';
            }
        }
    }

    endDrag(event: MouseEvent) {
        if (this.dragging()) {
            this.dragging.set(false);
            this.dialogRef.dragEnd(event as any);
            this.cd.detectChanges();
        }
    }

    resetPosition() {
        if (this.container()) {
            this.container().style.position = '';
            this.container().style.left = '';
            this.container().style.top = '';
            this.container().style.margin = '';
        }
    }

    bindDocumentResizeListeners() {
        if (!this.documentResizeListener()) {
            this.documentResizeListener.set(
                this.renderer.listen(this.document.defaultView, 'mousemove', (event) => {
                    this.onResize(event);
                })
            );
        }
        if (!this.documentResizeEndListener()) {
            this.documentResizeEndListener.set(
                this.renderer.listen(this.document.defaultView, 'mouseup', (event) => {
                    this.resizeEnd(event);
                })
            );
        }
    }

    unbindDocumentResizeListeners() {
        if (this.documentResizeListener()) {
            this.documentResizeListener()?.();
            this.documentResizeListener.set(null);
        }
        if (this.documentResizeEndListener()) {
            this.documentResizeEndListener()?.();
            this.documentResizeEndListener.set(null);
        }
    }

    initResize(event: MouseEvent) {
        this.resizing.set(true);
        this.lastPageX.set(event.pageX);
        this.lastPageY.set(event.pageY);
        this.dialogRef.resizeInit(event);
    }

    onResize(event: MouseEvent) {
        if (this.resizing()) {
            this.lastPageX.set(event.pageX);
            this.lastPageY.set(event.pageY);
        }
    }

    resizeEnd(event: MouseEvent) {
        if (this.resizing()) {
            this.resizing.set(false);
            this.dialogRef.resizeEnd(event);
        }
    }

    maximize() {
        this.maximized.set(!this.maximized());
        this.dialogRef.maximize({ maximized: this.maximized() });
    }

    enableModality() {
        if (this.ddconfig.dismissableMask && this.wrapper) {
            this.maskClickListener.set(
                this.renderer.listen(this.wrapper, 'mousedown', (event: any) => {
                    if (this.wrapper && this.wrapper.isSameNode(event.target)) {
                        this.hide();
                    }
                })
            );
        }
    }

    disableModality() {
        this.unbindMaskClickListener();
        this.cd.detectChanges();
    }

    unbindMaskClickListener() {
        if (this.maskClickListener()) {
            this.maskClickListener()?.();
            this.maskClickListener.set(null);
        }
    }

    bindDocumentEscapeListener() {
        if (this.ddconfig.closeOnEscape) {
            this.documentEscapeListener.set(
                this.renderer.listen(this.document, 'keydown', (event: KeyboardEvent) => {
                    if (event.key === 'Escape' && this.container()) {
                        this.hide();
                    }
                })
            );
        }
    }

    unbindDocumentEscapeListener() {
        if (this.documentEscapeListener()) {
            this.documentEscapeListener()?.();
            this.documentEscapeListener.set(null);
        }
    }

    createStyle() {
        if (!this.styleElement() && this.breakpoints) {
            this.styleElement.set(this.renderer.createElement('style'));
            this.styleElement().type = 'text/css';
            this.renderer.appendChild(this.document.head, this.styleElement());

            let innerHTML = '';
            for (let breakpoint in this.breakpoints) {
                innerHTML += `
                    @media screen and (max-width: ${breakpoint}) {
                        .p-dialog[${this.dialogId}] {
                            width: ${this.breakpoints[breakpoint]} !important;
                        }
                    }
                `;
            }
            this.renderer.setProperty(this.styleElement(), 'innerHTML', innerHTML);
        }
    }

    destroyStyle() {
        if (this.styleElement()) {
            this.renderer.removeChild(this.document.head, this.styleElement());
            this.styleElement.set(null);
        }
    }

    onDestroy() {
        this.onContainerDestroy();
        const componentRef = this.componentRef();

        if (componentRef && typeof componentRef.destroy === 'function') {
            componentRef.destroy();
        }
        this.destroyStyle();
    }
}

@NgModule({
    imports: [DynamicDialog, SharedModule],
    exports: [DynamicDialog, SharedModule]
})
export class DynamicDialogModule {}
