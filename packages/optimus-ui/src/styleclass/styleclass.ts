import { booleanAttribute, Directive, ElementRef, HostListener, input, NgModule, NgZone, OnDestroy, Renderer2, inject, signal } from '@angular/core';
import { addClass, getTargetElement, hasClass, isElement, removeClass } from '@openng/optimus-ui-utils';
import { VoidListener } from '@openng/optimus-ui/ts-helpers';

/**
 * StyleClass manages css classes declaratively to during enter/leave animations or just to toggle classes on an element.
 * @group Components
 */
@Directive({
    selector: '[pStyleClass]'
})
export class StyleClass implements OnDestroy {
    el = inject(ElementRef);
    renderer = inject(Renderer2);
    private zone = inject(NgZone);

    /**
     * Selector to define the target element. Available selectors are '@next', '@prev', '@parent' and '@grandparent'.
     * @group Props
     */
    readonly selector = input<string | undefined>(undefined, { alias: 'pStyleClass' });
    /**
     * Style class to add when item begins to get displayed.
     * @group Props
     */
    readonly enterFromClass = input<string | undefined>(undefined);
    /**
     * Style class to add during enter animation.
     * @group Props
     */
    readonly enterActiveClass = input<string | undefined>(undefined);
    /**
     * Style class to add when item begins to get displayed.
     * @group Props
     */
    readonly enterToClass = input<string | undefined>(undefined);
    /**
     * Style class to add when item begins to get hidden.
     * @group Props
     */
    readonly leaveFromClass = input<string | undefined>(undefined);
    /**
     * Style class to add during leave animation.
     * @group Props
     */
    readonly leaveActiveClass = input<string | undefined>(undefined);
    /**
     * Style class to add when leave animation is completed.
     * @group Props
     */
    readonly leaveToClass = input<string | undefined>(undefined);
    /**
     * Whether to trigger leave animation when outside of the element is clicked.
     * @group Props
     */
    readonly hideOnOutsideClick = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Adds or removes a class when no enter-leave animation is required.
     * @group Props
     */
    readonly toggleClass = input<string | undefined>(undefined);
    /**
     * Whether to trigger leave animation when escape key pressed.
     * @group Props
     */
    readonly hideOnEscape = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Whether to trigger leave animation when the target element resized.
     * @group Props
     */
    readonly hideOnResize = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Target element to listen resize. Valid values are "window", "document" or target element selector.
     * @group Props
     */
    readonly resizeSelector = input<string | undefined>(undefined);

    documentClickListener = signal<VoidListener>(undefined);

    documentKeydownListener = signal<VoidListener>(undefined);

    windowResizeListener = signal<VoidListener>(undefined);

    resizeObserver = signal<ResizeObserver | undefined>(undefined);

    target = signal<HTMLElement | null | undefined>(undefined);

    enterListener = signal<VoidListener>(undefined);

    leaveListener = signal<VoidListener>(undefined);

    animating = signal<boolean | undefined>(undefined);

    _resizeTarget = signal<any>(undefined);

    @HostListener('click')
    clickListener() {
        if (!this.target()) this.target.set(getTargetElement(this.selector(), this.el.nativeElement) as HTMLElement);

        if (this.toggleClass()) {
            this.toggle();
        } else {
            if ((this.target() as HTMLElement)?.offsetParent === null) this.enter();
            else this.leave();
        }
    }

    toggle() {
        if (hasClass(this.target()!, this.toggleClass() as string)) removeClass(this.target()!, this.toggleClass() as string);
        else addClass(this.target()!, this.toggleClass() as string);
    }

    enter() {
        if (this.enterActiveClass()) {
            if (!this.animating()) {
                this.animating.set(true);

                if (this.enterActiveClass()?.includes('slidedown')) {
                    (this.target() as HTMLElement).style.height = '0px';
                    removeClass(this.target()!, this.enterFromClass() || 'hidden');
                    (this.target() as HTMLElement).style.maxHeight = (this.target() as HTMLElement).scrollHeight + 'px';
                    addClass(this.target()!, this.enterFromClass() || 'hidden');
                    (this.target() as HTMLElement).style.height = '';
                }

                addClass(this.target()!, this.enterActiveClass());
                if (this.enterFromClass()) {
                    removeClass(this.target()!, this.enterFromClass());
                }

                const enterListener = this.renderer.listen(this.target()!, 'animationend', () => {
                    removeClass(this.target()!, this.enterActiveClass() as string);
                    if (this.enterToClass()) {
                        addClass(this.target()!, this.enterToClass());
                    }
                    this.enterListener()?.();

                    if (this.enterActiveClass()?.includes('slidedown')) {
                        (this.target() as HTMLElement).style.maxHeight = '';
                    }
                    this.animating.set(false);
                });

                this.enterListener.set(enterListener);
            }
        } else {
            if (this.enterFromClass()) {
                removeClass(this.target()!, this.enterFromClass());
            }

            if (this.enterToClass()) {
                addClass(this.target()!, this.enterToClass());
            }
        }

        if (this.hideOnOutsideClick()) {
            this.bindDocumentClickListener();
        }

        if (this.hideOnEscape()) {
            this.bindDocumentKeydownListener();
        }

        if (this.hideOnResize()) {
            this.bindResizeListener();
        }
    }

    leave() {
        if (this.leaveActiveClass()) {
            if (!this.animating()) {
                this.animating.set(true);
                addClass(this.target()!, this.leaveActiveClass());
                if (this.leaveFromClass()) {
                    removeClass(this.target()!, this.leaveFromClass());
                }

                const leaveListener = this.renderer.listen(this.target()!, 'animationend', () => {
                    removeClass(this.target()!, this.leaveActiveClass() as string);
                    if (this.leaveToClass()) {
                        addClass(this.target()!, this.leaveToClass());
                    }
                    this.leaveListener()?.();
                    this.animating.set(false);
                });

                this.leaveListener.set(leaveListener);
            }
        } else {
            if (this.leaveFromClass()) {
                removeClass(this.target()!, this.leaveFromClass());
            }

            if (this.leaveToClass()) {
                addClass(this.target()!, this.leaveToClass());
            }
        }

        if (this.hideOnOutsideClick()) {
            this.unbindDocumentClickListener();
        }

        if (this.hideOnEscape()) {
            this.unbindDocumentKeydownListener();
        }

        if (this.hideOnResize()) {
            this.unbindResizeListener();
        }
    }

    bindDocumentClickListener() {
        if (!this.documentClickListener()) {
            const documentClickListener = this.renderer.listen(this.el.nativeElement.ownerDocument, 'click', (event) => {
                if (!this.isVisible() || getComputedStyle(this.target() as HTMLElement).getPropertyValue('position') === 'static') this.unbindDocumentClickListener();
                else if (this.isOutsideClick(event)) this.leave();
            });

            this.documentClickListener.set(documentClickListener);
        }
    }

    bindDocumentKeydownListener() {
        if (!this.documentKeydownListener()) {
            this.zone.runOutsideAngular(() => {
                const documentKeydownListener = this.renderer.listen(this.el.nativeElement.ownerDocument, 'keydown', (event) => {
                    const { key, keyCode, which, type } = event;
                    if (!this.isVisible() || getComputedStyle(this.target() as HTMLElement).getPropertyValue('position') === 'static') this.unbindDocumentKeydownListener();
                    if (this.isVisible() && key === 'Escape' && keyCode === 27 && which === 27) this.leave();
                });

                this.documentKeydownListener.set(documentKeydownListener);
            });
        }
    }

    isVisible() {
        return (this.target() as HTMLElement).offsetParent !== null;
    }

    isOutsideClick(event: MouseEvent) {
        return !this.el.nativeElement.isSameNode(event.target) && !this.el.nativeElement.contains(event.target) && !(this.target() as HTMLElement).contains(<HTMLElement>event.target);
    }

    unbindDocumentClickListener() {
        if (this.documentClickListener()) {
            this.documentClickListener()?.();
            this.documentClickListener.set(null);
        }
    }

    unbindDocumentKeydownListener() {
        if (this.documentKeydownListener()) {
            this.documentKeydownListener()?.();
            this.documentKeydownListener.set(null);
        }
    }

    bindResizeListener() {
        this._resizeTarget.set(getTargetElement(this.resizeSelector()));
        if (isElement(this._resizeTarget())) {
            this.bindElementResizeListener();
        } else {
            this.bindWindowResizeListener();
        }
    }

    unbindResizeListener() {
        this.unbindWindowResizeListener();
        this.unbindElementResizeListener();
    }

    bindWindowResizeListener() {
        if (!this.windowResizeListener()) {
            this.zone.runOutsideAngular(() => {
                const windowResizeListener = this.renderer.listen(window, 'resize', () => {
                    if (!this.isVisible()) {
                        this.unbindWindowResizeListener();
                    } else {
                        this.leave();
                    }
                });

                this.windowResizeListener.set(windowResizeListener);
            });
        }
    }

    unbindWindowResizeListener() {
        if (this.windowResizeListener()) {
            this.windowResizeListener()?.();
            this.windowResizeListener.set(null);
        }
    }

    bindElementResizeListener() {
        if (!this.resizeObserver() && this._resizeTarget()) {
            let isFirstResize = true;
            const resizeObserver = new ResizeObserver(() => {
                if (isFirstResize) {
                    isFirstResize = false;
                    return;
                }

                if (this.isVisible()) {
                    this.leave();
                }
            });
            resizeObserver.observe(this._resizeTarget());
            this.resizeObserver.set(resizeObserver);
        }
    }

    unbindElementResizeListener() {
        if (this.resizeObserver()) {
            this.resizeObserver()?.disconnect();
            this.resizeObserver.set(undefined);
        }
    }

    ngOnDestroy() {
        this.target.set(null);
        this._resizeTarget.set(null);

        this.unbindDocumentClickListener();
        this.unbindDocumentKeydownListener();
        this.unbindResizeListener();
    }
}

@NgModule({
    imports: [StyleClass],
    exports: [StyleClass]
})
export class StyleClassModule {}
