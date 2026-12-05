import { ChangeDetectionStrategy, Component, ElementRef, TemplateRef, provideZonelessChangeDetection, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { nextFrame } from '@openng/optimus-ui-utils';
import { TooltipOptions } from '@openng/optimus-ui/api';
import { Tooltip } from './tooltip';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <input
            #inputElement
            pTooltip="Default tooltip text"
            [tooltipPosition]="tooltipPosition"
            [tooltipEvent]="tooltipEvent"
            [positionStyle]="positionStyle"
            [tooltipStyleClass]="tooltipStyleClass"
            [tooltipZIndex]="tooltipZIndex"
            [escape]="escape"
            [showDelay]="showDelay"
            [hideDelay]="hideDelay"
            [life]="life"
            [positionTop]="positionTop"
            [positionLeft]="positionLeft"
            [autoHide]="autoHide"
            [fitContent]="fitContent"
            [hideOnEscape]="hideOnEscape"
            [tooltipDisabled]="tooltipDisabled"
            [tooltipOptions]="tooltipOptions"
            [appendTo]="appendTo"
            type="text"
            placeholder="Hover me"
        />
    `
})
class TestBasicTooltipComponent {
    readonly inputElement = viewChild.required('inputElement', { read: ElementRef });

    tooltipPosition: 'right' | 'left' | 'top' | 'bottom' = 'right';
    tooltipEvent: 'hover' | 'focus' | 'both' = 'hover';
    positionStyle: string | undefined;
    tooltipStyleClass: string | undefined;
    tooltipZIndex: string | undefined;
    escape = true;
    showDelay: number | undefined;
    hideDelay: number | undefined;
    life: number | undefined;
    positionTop: number | undefined;
    positionLeft: number | undefined;
    autoHide = true;
    fitContent = true;
    hideOnEscape = true;
    tooltipDisabled = false;
    tooltipOptions: TooltipOptions | undefined;
    appendTo: any;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <input #templateElement [pTooltip]="tooltipTemplate" type="text" placeholder="Template tooltip" />
        <ng-template #tooltipTemplate>
            <div class="custom-tooltip">
                <strong>Custom Template</strong>
                <p>This is a custom tooltip template</p>
            </div>
        </ng-template>
    `
})
class TestTemplateTooltipComponent {
    readonly templateElement = viewChild.required('templateElement', { read: ElementRef });
    readonly tooltipTemplate = viewChild.required<TemplateRef<any>>('tooltipTemplate');
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <button #buttonElement pTooltip="Button tooltip" [tooltipOptions]="options" type="button">Click me</button> `
})
class TestTooltipOptionsComponent {
    readonly buttonElement = viewChild.required('buttonElement', { read: ElementRef });

    options: TooltipOptions = {
        tooltipLabel: 'Options tooltip',
        tooltipPosition: 'top',
        tooltipEvent: 'hover',
        showDelay: 100,
        hideDelay: 50,
        life: 2000,
        tooltipStyleClass: 'custom-options-tooltip'
    };
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <div #motionHost style="position: absolute; top: 200px; left: 200px">
            <button #buttonElement pTooltip="Motion tooltip" type="button">Hover me</button>
        </div>
    `
})
class TestMotionTooltipComponent {
    readonly motionHost = viewChild.required('motionHost', { read: ElementRef });
    readonly buttonElement = viewChild.required('buttonElement', { read: ElementRef });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <button #buttonElement [pTooltip]="content" type="button">Dynamic</button> `
})
class TestDynamicContentTooltipComponent {
    readonly buttonElement = viewChild.required('buttonElement', { read: ElementRef });

    content = 'Initial content';
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <button #buttonElement pTooltip [tooltipOptions]="options" type="button">Menu item</button> `
})
class TestBareTooltipOptionsComponent {
    readonly buttonElement = viewChild.required('buttonElement', { read: ElementRef });

    options: TooltipOptions = { tooltipLabel: 'Menu item label' };
}

describe('Tooltip', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [Tooltip],
            declarations: [TestBasicTooltipComponent, TestTemplateTooltipComponent, TestTooltipOptionsComponent, TestMotionTooltipComponent, TestDynamicContentTooltipComponent, TestBareTooltipOptionsComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
    });

    describe('Directive Initialization', () => {
        let fixture: ComponentFixture<TestBasicTooltipComponent>;
        let component: TestBasicTooltipComponent;
        let tooltipDirective: Tooltip;
        let inputElement: HTMLElement;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
            inputElement = component.inputElement().nativeElement;
        });

        it('should create the directive', () => {
            expect(tooltipDirective).toBeTruthy();
        });

        it('should have default values', () => {
            expect(tooltipDirective.tooltipPosition()).toBe('right');
            expect(tooltipDirective.tooltipEvent()).toBe('hover');
            expect(tooltipDirective.escape()).toBe(true);
            expect(tooltipDirective.autoHide()).toBe(true);
            expect(tooltipDirective.fitContent()).toBe(true);
            expect(tooltipDirective.hideOnEscape()).toBe(true);
            expect(tooltipDirective.content()).toBe('Default tooltip text');
            expect(tooltipDirective.disabled()).toBeFalsy();
        });

        it('should accept custom values', async () => {
            component.tooltipPosition = 'top';
            component.tooltipEvent = 'focus';
            component.escape = false;
            component.showDelay = 500;
            component.hideDelay = 300;
            component.life = 2000;
            component.autoHide = false;
            component.tooltipStyleClass = 'custom-tooltip';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tooltipDirective.tooltipPosition()).toBe('top');
            expect(tooltipDirective.tooltipEvent()).toBe('focus');
            expect(tooltipDirective.escape()).toBe(false);
            expect(tooltipDirective.showDelay()).toBe(500);
            expect(tooltipDirective.hideDelay()).toBe(300);
            expect(tooltipDirective.life()).toBe(2000);
            expect(tooltipDirective.autoHide()).toBe(false);
            expect(tooltipDirective.tooltipStyleClass()).toBe('custom-tooltip');
        });

        it('should disable tooltip when disabled is true', async () => {
            component.tooltipDisabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tooltipDirective.disabled()).toBe(true);
        });
    });

    describe('Tooltip Display and Hide Behavior', () => {
        let fixture: ComponentFixture<TestBasicTooltipComponent>;
        let component: TestBasicTooltipComponent;
        let tooltipDirective: Tooltip;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
        });

        it('should show tooltip on activation', () => {
            vi.spyOn(tooltipDirective, 'show');

            tooltipDirective.activate();

            expect(tooltipDirective.show).toHaveBeenCalled();
            expect(tooltipDirective.active()).toBe(true);
        });

        it('should hide tooltip on deactivation', () => {
            vi.spyOn(tooltipDirective, 'hide');

            tooltipDirective.activate();
            tooltipDirective.deactivate();

            expect(tooltipDirective.hide).toHaveBeenCalled();
            expect(tooltipDirective.active()).toBe(false);
        });

        it('should not show tooltip when disabled', async () => {
            component.tooltipDisabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.activate();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(tooltipDirective.container()).toBeFalsy();
        });

        it('should not show tooltip when content is empty', async () => {
            tooltipDirective.setOption({ tooltipLabel: '' });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.activate();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(tooltipDirective.container()).toBeFalsy();
        });
    });

    describe('Event Handling', () => {
        let fixture: ComponentFixture<TestBasicTooltipComponent>;
        let component: TestBasicTooltipComponent;
        let tooltipDirective: Tooltip;
        let inputElement: HTMLElement;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
            inputElement = component.inputElement().nativeElement;
        });

        it('should activate on mouse enter for hover event', () => {
            vi.spyOn(tooltipDirective, 'activate').mockImplementation(() => {});

            tooltipDirective.onMouseEnter(new MouseEvent('mouseenter'));

            expect(tooltipDirective.activate).toHaveBeenCalled();
        });

        it('should deactivate on mouse leave for hover event', () => {
            vi.spyOn(tooltipDirective, 'deactivate').mockImplementation(() => {});

            tooltipDirective.onMouseLeave(new MouseEvent('mouseleave') as any);

            expect(tooltipDirective.deactivate).toHaveBeenCalled();
        });

        it('should activate on focus for focus event', () => {
            vi.spyOn(tooltipDirective, 'activate').mockImplementation(() => {});

            tooltipDirective.onFocus(new FocusEvent('focus'));

            expect(tooltipDirective.activate).toHaveBeenCalled();
        });

        it('should deactivate on blur for focus event', () => {
            vi.spyOn(tooltipDirective, 'deactivate').mockImplementation(() => {});

            tooltipDirective.onBlur(new FocusEvent('blur'));

            expect(tooltipDirective.deactivate).toHaveBeenCalled();
        });

        it('should deactivate on input click', () => {
            vi.spyOn(tooltipDirective, 'deactivate').mockImplementation(() => {});

            tooltipDirective.onInputClick(new MouseEvent('click'));

            expect(tooltipDirective.deactivate).toHaveBeenCalled();
        });
    });

    describe('Re-entrant Mouse Enter', () => {
        let fixture: ComponentFixture<TestBasicTooltipComponent>;
        let component: TestBasicTooltipComponent;
        let tooltipDirective: Tooltip;
        let inputElement: HTMLElement;

        // Chrome dispatches a fresh mouseenter on the host when the element under the pointer is
        // detached - for instance an overlay rendered inside the host closing on click. The pointer
        // never moved, so no mouseleave precedes it. See issue #950.
        const enter = () => inputElement.dispatchEvent(new MouseEvent('mouseenter'));
        const leave = () => inputElement.dispatchEvent(new MouseEvent('mouseleave'));
        const click = () => inputElement.dispatchEvent(new MouseEvent('click'));

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
            inputElement = component.inputElement().nativeElement;
        });

        afterEach(() => {
            tooltipDirective.deactivate();
        });

        it('should activate on the first mouse enter', () => {
            const activateSpy = vi.spyOn(tooltipDirective, 'activate');

            enter();

            expect(activateSpy).toHaveBeenCalledTimes(1);
            expect(document.querySelector('.p-tooltip')).toBeTruthy();
        });

        it('should ignore a mouse enter that is not preceded by a mouse leave', () => {
            enter();
            tooltipDirective.deactivate();

            const activateSpy = vi.spyOn(tooltipDirective, 'activate');
            enter();

            expect(activateSpy).not.toHaveBeenCalled();
        });

        it('should activate again once the pointer has really left', () => {
            const activateSpy = vi.spyOn(tooltipDirective, 'activate');

            enter();
            leave();
            enter();

            expect(activateSpy).toHaveBeenCalledTimes(2);
        });

        it('should stay hidden when a click is followed by a re-entrant mouse enter', () => {
            enter();
            expect(document.querySelector('.p-tooltip')).toBeTruthy();

            // clicking the host dismisses the tooltip, then the detached-element enter arrives
            click();
            expect(document.querySelector('.p-tooltip')).toBeFalsy();

            enter();

            expect(document.querySelector('.p-tooltip')).toBeFalsy();
        });

        it('should show again after the pointer leaves and returns following a click', () => {
            enter();
            click();
            enter();
            expect(document.querySelector('.p-tooltip')).toBeFalsy();

            leave();
            enter();

            expect(document.querySelector('.p-tooltip')).toBeTruthy();
        });

        it('should reset the pointer state when the events are unbound', () => {
            enter();
            expect(tooltipDirective.pointerInside()).toBe(true);

            tooltipDirective.unbindEvents();

            expect(tooltipDirective.pointerInside()).toBe(false);
        });
    });

    describe('Positioning', () => {
        let fixture: ComponentFixture<TestBasicTooltipComponent>;
        let component: TestBasicTooltipComponent;
        let tooltipDirective: Tooltip;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
        });

        it('should get option values correctly', () => {
            tooltipDirective.setOption({ tooltipPosition: 'top' });
            tooltipDirective.setOption({ showDelay: 500 });

            expect(tooltipDirective.getOption('tooltipPosition')).toBe('top');
            expect(tooltipDirective.getOption('showDelay')).toBe(500);
        });

        it('should handle position changes', async () => {
            component.tooltipPosition = 'left';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tooltipDirective.tooltipPosition()).toBe('left');
        });

        it('should handle out of bounds check', () => {
            // Create a mock container for bounds testing
            const mockContainer = document.createElement('div');
            mockContainer.getBoundingClientRect = () =>
                ({
                    top: -100,
                    left: -100,
                    width: 200,
                    height: 50,
                    right: 100,
                    bottom: -50
                }) as any;

            tooltipDirective.container.set(mockContainer);

            expect(tooltipDirective.isOutOfBounds()).toBe(true);
        });
    });

    describe('Delay and Life Timeout', () => {
        let fixture: ComponentFixture<TestBasicTooltipComponent>;
        let component: TestBasicTooltipComponent;
        let tooltipDirective: Tooltip;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
        });

        it('should show tooltip after show delay', async () => {
            tooltipDirective.setOption({ showDelay: 500 });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            vi.spyOn(tooltipDirective, 'show').mockImplementation(() => {});

            tooltipDirective.activate();
            await new Promise((resolve) => setTimeout(resolve, 300));
            await fixture.whenStable();
            expect(tooltipDirective.show).not.toHaveBeenCalled();

            await new Promise((resolve) => setTimeout(resolve, 200));
            await fixture.whenStable();
            expect(tooltipDirective.show).toHaveBeenCalled();
        });

        it('should hide tooltip after hide delay', async () => {
            tooltipDirective.setOption({ hideDelay: 300 });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.activate();

            vi.spyOn(tooltipDirective, 'hide').mockImplementation(() => {});
            tooltipDirective.deactivate();

            await new Promise((resolve) => setTimeout(resolve, 200));
            await fixture.whenStable();
            expect(tooltipDirective.hide).not.toHaveBeenCalled();

            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            expect(tooltipDirective.hide).toHaveBeenCalled();
        });

        it('should clear timeouts correctly', () => {
            tooltipDirective.showTimeout.set(setTimeout(() => {}, 1000));
            tooltipDirective.hideTimeout.set(setTimeout(() => {}, 1000));

            tooltipDirective.clearTimeouts();

            expect(tooltipDirective.showTimeout()).toBeNull();
            expect(tooltipDirective.hideTimeout()).toBeNull();
        });
    });

    describe('Accessibility and Keyboard Navigation', () => {
        let fixture: ComponentFixture<TestBasicTooltipComponent>;
        let component: TestBasicTooltipComponent;
        let tooltipDirective: Tooltip;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
        });

        it('should handle escape key when hideOnEscape is true', async () => {
            vi.spyOn(tooltipDirective, 'deactivate').mockImplementation(() => {});
            tooltipDirective.setOption({ hideOnEscape: true });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            // Simulate document escape listener setup
            tooltipDirective.activate();

            expect(tooltipDirective.deactivate).not.toHaveBeenCalled();
        });

        it('should find correct target element', () => {
            const mockElement = document.createElement('div');
            mockElement.classList.add('p-inputwrapper');
            const input = document.createElement('input');
            mockElement.appendChild(input);

            const target = tooltipDirective.getTarget(mockElement);
            expect(target!.tagName.toLowerCase()).toBe('input');
        });

        it('should return element itself if not p-inputwrapper', () => {
            const mockElement = document.createElement('button');

            const target = tooltipDirective.getTarget(mockElement);
            expect(target).toBe(mockElement);
        });
    });

    describe('Styling and Custom Options', () => {
        let fixture: ComponentFixture<TestBasicTooltipComponent>;
        let component: TestBasicTooltipComponent;
        let tooltipDirective: Tooltip;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
        });

        it('should handle autoHide option correctly', async () => {
            tooltipDirective.setOption({ autoHide: false });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            expect(tooltipDirective.isAutoHide()).toBe(false);

            tooltipDirective.setOption({ autoHide: true });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            expect(tooltipDirective.isAutoHide()).toBe(true);
        });

        it('should update text content correctly', async () => {
            tooltipDirective.tooltipText.set(document.createElement('div'));
            tooltipDirective.setOption({ escape: true });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            vi.spyOn(document, 'createTextNode');

            tooltipDirective.setOption({ tooltipLabel: 'Test content' });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.updateText();

            expect(document.createTextNode).toHaveBeenCalledWith('Test content');
        });

        it('should reset previous content without assigning innerHTML when escape is true', async () => {
            const tooltipText = document.createElement('div');
            tooltipText.appendChild(document.createTextNode('Previous content'));
            Object.defineProperty(tooltipText, 'innerHTML', {
                configurable: true,
                get: () => '',
                set: () => {
                    // Mimics a Trusted Types enabled document rejecting plain string assignments
                    throw new TypeError("Failed to set the 'innerHTML' property on 'Element': This document requires 'TrustedHTML' assignment.");
                }
            });

            tooltipDirective.tooltipText.set(tooltipText);
            tooltipDirective.setOption({ escape: true });
            tooltipDirective.setOption({ tooltipLabel: 'New content' });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(() => tooltipDirective.updateText()).not.toThrow();
            expect(tooltipText.childNodes.length).toBe(1);
            expect(tooltipText.textContent).toBe('New content');
        });

        it('should handle HTML content when escape is false', async () => {
            tooltipDirective.tooltipText.set(document.createElement('div'));
            tooltipDirective.setOption({ escape: false });
            tooltipDirective.setOption({ tooltipLabel: '<strong>Bold</strong>' });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.updateText();

            expect(tooltipDirective.tooltipText().innerHTML).toBe('<strong>Bold</strong>');
        });
    });

    describe('Template Content', () => {
        let fixture: ComponentFixture<TestTemplateTooltipComponent>;
        let component: TestTemplateTooltipComponent;
        let tooltipDirective: Tooltip;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestTemplateTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
        });

        it('should handle template content', () => {
            expect(tooltipDirective.content()).toEqual(component.tooltipTemplate());
        });
    });

    describe('Tooltip Options', () => {
        let fixture: ComponentFixture<TestTooltipOptionsComponent>;
        let component: TestTooltipOptionsComponent;
        let tooltipDirective: Tooltip;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestTooltipOptionsComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
        });

        it('should apply tooltip options configuration', () => {
            expect(tooltipDirective.getOption('tooltipLabel')).toBe('Options tooltip');
            expect(tooltipDirective.getOption('tooltipPosition')).toBe('top');
            expect(tooltipDirective.getOption('showDelay')).toBe(100);
            expect(tooltipDirective.getOption('hideDelay')).toBe(50);
            expect(tooltipDirective.getOption('life')).toBe(2000);
            expect(tooltipDirective.getOption('tooltipStyleClass')).toBe('custom-options-tooltip');
        });

        it('should update options when tooltipOptions changes', async () => {
            component.options = {
                ...component.options,
                tooltipLabel: 'Updated tooltip',
                tooltipPosition: 'bottom'
            };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tooltipDirective.getOption('tooltipLabel')).toBe('Updated tooltip');
            expect(tooltipDirective.getOption('tooltipPosition')).toBe('bottom');
        });
    });

    describe('Input Synchronization', () => {
        const render = async (fixture: ComponentFixture<unknown>) => {
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
        };

        afterEach(() => {
            document.querySelectorAll('.p-tooltip').forEach((el) => el.remove());
        });

        it('should let an input changed after tooltipOptions override that option', async () => {
            const fixture = TestBed.createComponent(TestBasicTooltipComponent);
            fixture.detectChanges();
            const tooltipDirective = fixture.debugElement.query(By.directive(Tooltip)).injector.get(Tooltip);

            fixture.componentInstance.tooltipOptions = { tooltipPosition: 'bottom' };
            await render(fixture);
            expect(tooltipDirective.getOption('tooltipPosition')).toBe('bottom');

            fixture.componentInstance.tooltipPosition = 'left';
            await render(fixture);
            expect(tooltipDirective.getOption('tooltipPosition')).toBe('left');
        });

        it('should keep the option default when an input is bound to undefined', () => {
            const fixture = TestBed.createComponent(TestBasicTooltipComponent);
            fixture.detectChanges();
            const tooltipDirective = fixture.debugElement.query(By.directive(Tooltip)).injector.get(Tooltip);

            expect(tooltipDirective.tooltipZIndex()).toBeUndefined();
            expect(tooltipDirective.getOption('tooltipZIndex')).toBe('auto');
        });

        it('should show the tooltipOptions label when pTooltip is a bare attribute', () => {
            const fixture = TestBed.createComponent(TestBareTooltipOptionsComponent);
            fixture.detectChanges();
            const tooltipDirective = fixture.debugElement.query(By.directive(Tooltip)).injector.get(Tooltip);

            expect(tooltipDirective.content()).toBe('');
            expect(tooltipDirective.getOption('tooltipLabel')).toBe('Menu item label');

            tooltipDirective.activate();

            expect(tooltipDirective.container().textContent).toBe('Menu item label');
            tooltipDirective.deactivate();
        });

        it('should update the visible tooltip when pTooltip changes and hide it when emptied', async () => {
            const fixture = TestBed.createComponent(TestDynamicContentTooltipComponent);
            fixture.detectChanges();
            const tooltipDirective = fixture.debugElement.query(By.directive(Tooltip)).injector.get(Tooltip);

            tooltipDirective.activate();
            expect(tooltipDirective.container().textContent).toBe('Initial content');

            fixture.componentInstance.content = 'Changed content';
            await render(fixture);
            expect(tooltipDirective.container().textContent).toBe('Changed content');

            fixture.componentInstance.content = '';
            await render(fixture);
            expect(tooltipDirective.container()).toBeFalsy();
        });

        it('should deactivate a visible tooltip when tooltipDisabled becomes true', async () => {
            const fixture = TestBed.createComponent(TestBasicTooltipComponent);
            fixture.detectChanges();
            const tooltipDirective = fixture.debugElement.query(By.directive(Tooltip)).injector.get(Tooltip);

            tooltipDirective.activate();
            expect(tooltipDirective.container()).toBeTruthy();

            const deactivateSpy = vi.spyOn(tooltipDirective, 'deactivate');
            fixture.componentInstance.tooltipDisabled = true;
            await render(fixture);

            expect(deactivateSpy).toHaveBeenCalled();
            expect(tooltipDirective.container()).toBeFalsy();
            expect(tooltipDirective.getOption('disabled')).toBe(true);
        });

        it('should remove a body-appended tooltip when appendTo and tooltipDisabled change together', async () => {
            const fixture = TestBed.createComponent(TestBasicTooltipComponent);
            fixture.componentInstance.hideDelay = 0;
            fixture.detectChanges();
            const tooltipDirective = fixture.debugElement.query(By.directive(Tooltip)).injector.get(Tooltip);
            const localTarget = document.createElement('div');
            document.body.appendChild(localTarget);

            tooltipDirective.activate();
            const container = tooltipDirective.container();
            expect(container.parentElement).toBe(document.body);

            fixture.componentInstance.appendTo = localTarget;
            fixture.componentInstance.tooltipDisabled = true;
            await render(fixture);

            expect(container.isConnected).toBe(false);
            expect(tooltipDirective.container()).toBeFalsy();
            expect(tooltipDirective.getOption('disabled')).toBe(true);
            expect(tooltipDirective.getOption('appendTo')).toBe(localTarget);

            localTarget.remove();
        });

        it('should bind listeners for the tooltipEvent set before the first render', () => {
            const fixture = TestBed.createComponent(TestBasicTooltipComponent);
            fixture.componentInstance.tooltipEvent = 'focus';
            fixture.detectChanges();
            const tooltipDirective = fixture.debugElement.query(By.directive(Tooltip)).injector.get(Tooltip);
            const inputElement = fixture.componentInstance.inputElement().nativeElement;
            const activateSpy = vi.spyOn(tooltipDirective, 'activate').mockImplementation(() => {});

            inputElement.dispatchEvent(new MouseEvent('mouseenter'));
            expect(activateSpy).not.toHaveBeenCalled();

            inputElement.dispatchEvent(new FocusEvent('focus'));
            expect(activateSpy).toHaveBeenCalled();
        });
    });

    describe('Edge Cases and Cleanup', () => {
        let fixture: ComponentFixture<TestBasicTooltipComponent>;
        let component: TestBasicTooltipComponent;
        let tooltipDirective: Tooltip;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
        });

        it('should prevent multiple activations during interaction', () => {
            vi.spyOn(tooltipDirective, 'show').mockImplementation(() => {});

            tooltipDirective.activate();
            tooltipDirective.activate(); // Second activation should be ignored

            expect(tooltipDirective.show).toHaveBeenCalledTimes(1);
        });

        it('should handle container removal safely', () => {
            expect(() => {
                tooltipDirective.remove();
            }).not.toThrow();
        });

        it('should handle window resize events', () => {
            vi.spyOn(tooltipDirective, 'hide').mockImplementation(() => {});

            tooltipDirective.onWindowResize(new Event('resize'));

            expect(tooltipDirective.hide).toHaveBeenCalled();
        });

        it('should unbind all event listeners on destroy', () => {
            vi.spyOn(tooltipDirective, 'unbindEvents').mockImplementation(() => {});

            tooltipDirective.ngOnDestroy();

            expect(tooltipDirective.unbindEvents).toHaveBeenCalled();
        });

        it('should clear all timeouts on destroy', () => {
            tooltipDirective.showTimeout.set(setTimeout(() => {}, 500));

            vi.spyOn(tooltipDirective, 'clearTimeouts');
            tooltipDirective.ngOnDestroy();

            expect(tooltipDirective.clearTimeouts).toHaveBeenCalled();
        });

        it('should handle mouseenter without existing container', () => {
            vi.spyOn(tooltipDirective, 'activate').mockImplementation(() => {});

            tooltipDirective.container.set(null);
            tooltipDirective.showTimeout.set(null);

            tooltipDirective.onMouseEnter(new MouseEvent('mouseenter'));

            expect(tooltipDirective.activate).toHaveBeenCalled();
        });

        it('should handle mouseleave with non-autoHide tooltip', () => {
            vi.spyOn(tooltipDirective, 'deactivate').mockImplementation(() => {});

            const mouseLeaveEvent = new MouseEvent('mouseleave', {
                relatedTarget: document.createElement('div')
            });

            tooltipDirective.onMouseLeave(mouseLeaveEvent as any);

            expect(tooltipDirective.deactivate).toHaveBeenCalled();
        });

        it('should handle options updates correctly', async () => {
            const initialOptions = { ...tooltipDirective._tooltipOptions() };

            tooltipDirective.setOption({ tooltipLabel: 'New label' });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tooltipDirective.getOption('tooltipLabel')).toBe('New label');
            expect(tooltipDirective._tooltipOptions()).not.toEqual(initialOptions);
        });
    });

    describe('Animating Ancestors', () => {
        let fixture: ComponentFixture<TestMotionTooltipComponent>;
        let component: TestMotionTooltipComponent;
        let tooltipDirective: Tooltip;
        let motionHost: HTMLElement;

        const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

        const animateHost = () => motionHost.animate([{ transform: 'translateY(0px)' }, { transform: 'translateY(120px)' }], { duration: 400, fill: 'forwards' });

        const getContainerTop = () => parseFloat((tooltipDirective.container() as HTMLElement).style.top);

        const getSide = () => ['top', 'bottom', 'left', 'right'].find((side) => (tooltipDirective.container() as HTMLElement).classList.contains(`p-tooltip-${side}`));

        beforeEach(() => {
            fixture = TestBed.createComponent(TestMotionTooltipComponent);
            component = fixture.componentInstance;
            // Test files share one page, so earlier ones can leave it scrolled or taller than the
            // viewport. Pinning the host to the viewport keeps every side of the target in bounds.
            fixture.nativeElement.style.cssText = 'position: fixed; top: 0; left: 0';
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
            motionHost = component.motionHost().nativeElement;
        });

        afterEach(() => {
            motionHost.getAnimations().forEach((animation) => animation.cancel());
            tooltipDirective.container() && tooltipDirective.hide();
        });

        it('should show the tooltip without waiting when it sits inside a dialog', () => {
            const dialog = document.createElement('p-dialog');

            motionHost.parentElement!.insertBefore(dialog, motionHost);
            dialog.appendChild(motionHost);

            tooltipDirective.activate();

            expect((tooltipDirective.container() as HTMLElement).style.display).toBe('inline-block');
        });

        it('should keep the tooltip aligned while an ancestor animates', async () => {
            const animation = animateHost();

            tooltipDirective.activate();
            const initialTop = getContainerTop();

            animation.finish();
            await nextFrame();

            expect(getContainerTop()).toBeCloseTo(initialTop + 120, 0);
        });

        it('should follow a dialog moved by a class driven CSS animation', async () => {
            const dialog = document.createElement('p-dialog');

            // Unknown elements are inline, and transforms do not apply to those.
            dialog.style.display = 'block';
            motionHost.parentElement!.insertBefore(dialog, motionHost);
            dialog.appendChild(motionHost);

            const style = document.createElement('style');

            style.textContent = `
                @keyframes tooltip-dialog-enter { from { transform: translateY(0px); } to { transform: translateY(150px); } }
                .tooltip-dialog-entering { animation: tooltip-dialog-enter 400ms linear forwards; }
            `;
            document.head.appendChild(style);
            dialog.classList.add('tooltip-dialog-entering');

            tooltipDirective.activate();
            const initialTop = getContainerTop();

            await wait(600);
            const settledTop = getContainerTop();
            style.remove();

            expect(settledTop).toBeCloseTo(initialTop + 150, 0);
        });

        it('should keep the resolved side while the target moves', async () => {
            // Far enough that every side is out of bounds, so a re-resolve mid flight would be visible.
            const animation = motionHost.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(4000px)' }], { duration: 600, easing: 'linear', fill: 'forwards' });

            tooltipDirective.activate();
            const initialSide = getSide();

            await wait(250);
            const sideWhileMoving = getSide();

            animation.finish();
            await nextFrame();

            expect(initialSide).toBe('right');
            expect(sideWhileMoving).toBe(initialSide);
            expect(getSide()).not.toBe(initialSide);
        });

        it('should stop realigning once the tooltip is hidden', async () => {
            const animation = animateHost();

            tooltipDirective.activate();
            tooltipDirective.hide();

            const alignSpy = vi.spyOn(tooltipDirective, 'align');
            animation.finish();
            await nextFrame();

            expect(alignSpy).not.toHaveBeenCalled();
        });
    });

    describe('PassThrough', () => {
        @Component({
            changeDetection: ChangeDetectionStrategy.Eager,
            standalone: false,
            template: ` <input #inputElement pTooltip="PT Test Tooltip" [pt]="pt" type="text" /> `
        })
        class TestPTTooltipComponent {
            readonly inputElement = viewChild.required('inputElement', { read: ElementRef });
            testValue = false;
            pt: any = {};
        }

        let fixture: ComponentFixture<TestPTTooltipComponent>;
        let component: TestPTTooltipComponent;
        let tooltipDirective: Tooltip;
        let inputEl: HTMLElement;

        beforeEach(async () => {
            await TestBed.configureTestingModule({
                imports: [Tooltip],
                declarations: [TestPTTooltipComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            fixture = TestBed.createComponent(TestPTTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
            inputEl = component.inputElement().nativeElement;
        });

        // Case 1: Simple string classes
        it('should apply simple string classes via PT', async () => {
            component.pt = {
                root: 'ROOT_CLASS'
            };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.activate();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            const tooltipContainer = document.querySelector('.p-tooltip');
            expect(tooltipContainer?.classList.contains('ROOT_CLASS')).toBeTruthy();

            tooltipDirective.deactivate();
        });

        it('should apply PT classes to dynamically created elements', async () => {
            component.pt = {
                root: 'ROOT_CLASS',
                arrow: 'ARROW_CLASS',
                text: 'TEXT_CLASS'
            };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.activate();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            const tooltipContainer = document.querySelector('.p-tooltip');
            const tooltipArrow = document.querySelector('.p-tooltip-arrow');
            const tooltipText = document.querySelector('.p-tooltip-text');

            expect(tooltipContainer?.classList.contains('ROOT_CLASS')).toBeTruthy();
            expect(tooltipArrow?.classList.contains('ARROW_CLASS')).toBeTruthy();
            expect(tooltipText?.classList.contains('TEXT_CLASS')).toBeTruthy();

            tooltipDirective.deactivate();
        });

        // Case 2: Objects with class, style, data attributes
        it('should apply PT object attributes', async () => {
            component.pt = {
                root: {
                    class: 'PT_ROOT_CLASS',
                    style: { 'background-color': 'yellow' },
                    'data-test-id': 'host-test',
                    'aria-label': 'Host Aria Label'
                }
            };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.activate();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            const tooltipContainer = document.querySelector('.p-tooltip') as HTMLElement;

            expect(tooltipContainer?.classList.contains('PT_ROOT_CLASS')).toBeTruthy();
            expect(tooltipContainer?.style.backgroundColor).toBe('yellow');
            expect(tooltipContainer?.getAttribute('data-test-id')).toBe('host-test');
            expect(tooltipContainer?.getAttribute('aria-label')).toBe('Host Aria Label');

            tooltipDirective.deactivate();
        });

        it('should apply PT object to dynamic elements', async () => {
            component.pt = {
                root: {
                    class: 'ROOT_PT_CLASS',
                    style: { border: '2px solid blue' },
                    'data-root-id': 'root-test'
                },
                text: {
                    class: 'TEXT_PT_CLASS',
                    'aria-label': 'Tooltip Text'
                }
            };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.activate();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            const tooltipContainer = document.querySelector('.p-tooltip') as HTMLElement;
            const tooltipText = document.querySelector('.p-tooltip-text') as HTMLElement;

            expect(tooltipContainer?.classList.contains('ROOT_PT_CLASS')).toBeTruthy();
            expect(tooltipContainer?.style.border).toBe('2px solid blue');
            expect(tooltipContainer?.getAttribute('data-root-id')).toBe('root-test');
            expect(tooltipText?.classList.contains('TEXT_PT_CLASS')).toBeTruthy();
            expect(tooltipText?.getAttribute('aria-label')).toBe('Tooltip Text');

            tooltipDirective.deactivate();
        });

        // Case 3: Mixed object and string values
        it('should handle mixed PT values', async () => {
            component.pt = {
                root: 'SIMPLE_ROOT_CLASS',
                arrow: {
                    class: 'OBJECT_ARROW_CLASS'
                }
            };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.activate();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            const tooltipContainer = document.querySelector('.p-tooltip');
            const tooltipArrow = document.querySelector('.p-tooltip-arrow');

            expect(tooltipContainer?.classList.contains('SIMPLE_ROOT_CLASS')).toBeTruthy();
            expect(tooltipArrow?.classList.contains('OBJECT_ARROW_CLASS')).toBeTruthy();

            tooltipDirective.deactivate();
        });

        // Case 5: Event binding
        it('should handle PT event bindings', async () => {
            let clicked = false;
            component.pt = {
                root: {
                    onclick: () => {
                        clicked = true;
                    }
                }
            };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.activate();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            const tooltipContainer = document.querySelector('.p-tooltip') as HTMLElement;
            tooltipContainer.click();
            expect(clicked).toBeTruthy();

            tooltipDirective.deactivate();
        });

        // Additional test: PT on all tooltip sections
        it('should apply PT to all tooltip sections', async () => {
            component.pt = {
                root: 'ROOT_PT',
                arrow: 'ARROW_PT',
                text: 'TEXT_PT'
            };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            tooltipDirective.activate();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            const container = document.querySelector('.p-tooltip');
            const arrow = document.querySelector('.p-tooltip-arrow');
            const text = document.querySelector('.p-tooltip-text');

            expect(container?.classList.contains('ROOT_PT')).toBeTruthy();
            expect(arrow?.classList.contains('ARROW_PT')).toBeTruthy();
            expect(text?.classList.contains('TEXT_PT')).toBeTruthy();

            tooltipDirective.deactivate();
        });

        // Test PT attribute removal
        it('should remove attributes when PT value is null', async () => {
            const container = document.querySelector('.p-tooltip');
            component.pt = {
                root: {
                    'data-test': null
                }
            };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(container?.hasAttribute('data-test')).toBeFalsy();
        });
    });
});
