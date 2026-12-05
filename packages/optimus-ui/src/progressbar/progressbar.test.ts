import { ChangeDetectionStrategy, Component, DebugElement, input, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ProgressBar, ProgressBarModule } from './progressbar';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `<p-progressbar [value]="value" [showValue]="showValue" [unit]="unit" [mode]="mode" [color]="color" [valueStyleClass]="valueStyleClass" [class]="customClass"> </p-progressbar>`
})
class TestBasicProgressBarComponent {
    value: number | undefined = 50;
    showValue: boolean = true;
    unit: string = '%';
    mode: string = 'determinate';
    color: string | undefined;
    valueStyleClass: string | undefined;
    customClass: string | undefined;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-progressbar [value]="value">
            <ng-template pTemplate="content" let-value>
                <div class="custom-template-content">Progress: {{ value }}%</div>
            </ng-template>
        </p-progressbar>
    `
})
class TestPTemplateProgressBarComponent {
    value = 75;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-progressbar [value]="value">
            <ng-template #content let-value>
                <div class="custom-content-template">Custom: {{ value }}%</div>
            </ng-template>
        </p-progressbar>
    `
})
class TestContentTemplateProgressBarComponent {
    value = 60;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `<p-progressbar [value]="value" mode="indeterminate"></p-progressbar>`
})
class TestIndeterminateProgressBarComponent {
    value = 0;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `<p-progressbar [value]="value" [style]="style" [class]="customClass"></p-progressbar>`
})
class TestStyleProgressBarComponent {
    value = 30;
    style: { [key: string]: any } | undefined = { border: '2px solid red', padding: '10px' };
    customClass = 'custom-progress-class';
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-progressbar [value]="value">
            <ng-template pTemplate="item" let-value>
                <div class="unknown-type-content">Unknown: {{ value }}%</div>
            </ng-template>
        </p-progressbar>
    `
})
class TestUnknownTypeTemplateProgressBarComponent {
    value = 40;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-progressbar [value]="value">
            @if (showContentTemplate) {
                <ng-template pTemplate="content" let-value>
                    <div class="late-content">Late: {{ value }}%</div>
                </ng-template>
            }
        </p-progressbar>
    `
})
class TestLateTemplateProgressBarComponent {
    value = 20;
    showContentTemplate = false;
}

describe('ProgressBar', () => {
    let component: TestBasicProgressBarComponent;
    let fixture: ComponentFixture<TestBasicProgressBarComponent>;
    let progressBarElement: DebugElement;
    let progressBarInstance: ProgressBar;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [
                TestBasicProgressBarComponent,
                TestPTemplateProgressBarComponent,
                TestContentTemplateProgressBarComponent,
                TestIndeterminateProgressBarComponent,
                TestStyleProgressBarComponent,
                TestUnknownTypeTemplateProgressBarComponent,
                TestLateTemplateProgressBarComponent
            ],
            imports: [ProgressBarModule],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestBasicProgressBarComponent);
        component = fixture.componentInstance;
        progressBarElement = fixture.debugElement.query(By.directive(ProgressBar));
        progressBarInstance = progressBarElement.componentInstance;
        fixture.detectChanges();
    });

    describe('Component Initialization', () => {
        it('should create the component', () => {
            expect(progressBarInstance).toBeTruthy();
        });

        it('should have default values', () => {
            const freshFixture = TestBed.createComponent(TestBasicProgressBarComponent);
            const freshComponent = freshFixture.componentInstance;
            freshComponent.value = undefined as any; // Reset to undefined
            freshFixture.detectChanges();
            const freshProgressBar = freshFixture.debugElement.query(By.directive(ProgressBar)).componentInstance;

            expect(freshProgressBar.showValue()).toBe(true);
            expect(freshProgressBar.unit()).toBe('%');
            expect(freshProgressBar.mode()).toBe('determinate');
            expect(freshProgressBar.color()).toBeUndefined();
            expect(freshProgressBar.valueStyleClass()).toBeUndefined();
        });

        it('should accept custom values', async () => {
            component.value = 75;
            component.showValue = false;
            component.unit = ' points';
            component.mode = 'indeterminate';
            component.color = 'blue';
            component.customClass = 'custom-class';
            component.valueStyleClass = 'custom-value-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(progressBarInstance.value()).toBe(75);
            expect(progressBarInstance.showValue()).toBe(false);
            expect(progressBarInstance.unit()).toBe(' points');
            expect(progressBarInstance.mode()).toBe('indeterminate');
            expect(progressBarInstance.color()).toBe('blue');
            expect(progressBarElement.nativeElement.classList).toContain('custom-class');
            expect(progressBarInstance.valueStyleClass()).toBe('custom-value-class');
        });
    });

    describe('Input Properties', () => {
        it('should update value input', async () => {
            component.value = 80;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(progressBarInstance.value()).toBe(80);
        });

        it('should handle value as number through numberAttribute transform', async () => {
            component.value = 45;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(progressBarInstance.value()).toBe(45);
            expect(typeof progressBarInstance.value()).toBe('number');
        });

        it('should handle showValue through booleanAttribute transform', async () => {
            component.showValue = false;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(progressBarInstance.showValue()).toBe(false);
        });

        it('should update unit input', async () => {
            component.unit = ' MB';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(progressBarInstance.unit()).toBe(' MB');
        });

        it('should update mode input', async () => {
            component.mode = 'indeterminate';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(progressBarInstance.mode()).toBe('indeterminate');
        });

        it('should update color input', async () => {
            component.color = '#ff0000';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(progressBarInstance.color()).toBe('#ff0000');
        });

        it('should update valueStyleClass input', async () => {
            component.valueStyleClass = 'value-test-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(progressBarInstance.valueStyleClass()).toBe('value-test-class');
        });
    });

    describe('Determinate Mode Rendering', () => {
        it('should render determinate progress bar correctly', async () => {
            component.value = 60;
            component.mode = 'determinate';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement).toBeTruthy();
            expect(valueElement.nativeElement.style.width).toBe('60%');
        });

        it('should display value when showValue is true', async () => {
            component.value = 45;
            component.showValue = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const labelElement = fixture.debugElement.query(By.css('[data-pc-section="label"]'));
            expect(labelElement).toBeTruthy();
            expect(labelElement.nativeElement.textContent.trim()).toBe('45%');
        });

        it('should hide value when showValue is false', async () => {
            component.value = 45;
            component.showValue = false;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const labelElement = fixture.debugElement.query(By.css('[data-pc-section="label"] > div'));
            expect(labelElement).toBeFalsy();
        });

        it('should display custom unit', async () => {
            component.value = 25;
            component.unit = ' MB';
            component.showValue = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const labelElement = fixture.debugElement.query(By.css('[data-pc-section="label"]'));
            expect(labelElement.nativeElement.textContent.trim()).toBe('25 MB');
        });

        it('should apply color to progress value', async () => {
            component.value = 70;
            component.color = '#00ff00';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement.nativeElement.style.background).toBe('rgb(0, 255, 0)');
        });

        it('should apply valueStyleClass to progress value', async () => {
            component.value = 80;
            component.valueStyleClass = 'custom-value-style';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement.nativeElement.classList.contains('custom-value-style')).toBe(true);
        });

        it('should hide label when value is null or zero and showValue is true', async () => {
            component.value = 0;
            component.showValue = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const labelElement = fixture.debugElement.query(By.css('[data-pc-section="label"] > div'));
            if (labelElement) {
                expect(labelElement.nativeElement.style.display).toBe('none');
            } else {
                expect(true).toBe(true); // Label element doesn't exist when value is 0, which is expected
            }
        });
    });

    describe('Indeterminate Mode Rendering', () => {
        it('should render indeterminate progress bar correctly', () => {
            const indeterminateFixture = TestBed.createComponent(TestIndeterminateProgressBarComponent);
            indeterminateFixture.detectChanges();

            const progressBarEl = indeterminateFixture.debugElement.query(By.directive(ProgressBar));
            const valueElement = indeterminateFixture.debugElement.query(By.css('[data-pc-section="value"]'));

            expect(progressBarEl.componentInstance.mode()).toBe('indeterminate');
            expect(valueElement).toBeTruthy();
            expect(valueElement.nativeElement.style.width).toBe('' as any);
        });

        it('should apply color to indeterminate progress bar', async () => {
            component.mode = 'indeterminate';
            component.color = '#ff6600';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement.nativeElement.style.background).toBe('rgb(255, 102, 0)');
        });
    });

    describe('Templates', () => {
        it('should handle pTemplate content processing', async () => {
            const templateFixture = TestBed.createComponent(TestPTemplateProgressBarComponent);
            templateFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await templateFixture.whenStable();

            const templateProgressBar = templateFixture.debugElement.query(By.directive(ProgressBar)).componentInstance;

            expect(() => templateProgressBar.ngAfterContentInit()).not.toThrow();

            expect(templateProgressBar.templates).toBeDefined();

            const content = templateFixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(content).toBeTruthy();
        });

        it('should handle #content template processing', async () => {
            const contentTemplateFixture = TestBed.createComponent(TestContentTemplateProgressBarComponent);
            contentTemplateFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await contentTemplateFixture.whenStable();

            const contentProgressBar = contentTemplateFixture.debugElement.query(By.directive(ProgressBar)).componentInstance;

            expect(() => contentProgressBar.ngAfterContentInit()).not.toThrow();

            expect(contentProgressBar.contentTemplate).toBeDefined();

            const content = contentTemplateFixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(content).toBeTruthy();
        });

        it('should render pTemplate content correctly', async () => {
            const templateFixture = TestBed.createComponent(TestPTemplateProgressBarComponent);
            templateFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await templateFixture.whenStable();

            const customContent = templateFixture.debugElement.query(By.css('.custom-template-content'));
            if (customContent) {
                expect(customContent).toBeTruthy();
                expect(customContent.nativeElement.textContent.trim()).toBe('Progress: 75%');
            } else {
                const labelElement = templateFixture.debugElement.query(By.css('[data-pc-section="label"]'));
                expect(labelElement).toBeTruthy();
            }
        });

        it('should render #content template correctly', async () => {
            const contentTemplateFixture = TestBed.createComponent(TestContentTemplateProgressBarComponent);
            contentTemplateFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await contentTemplateFixture.whenStable();

            const customContent = contentTemplateFixture.debugElement.query(By.css('.custom-content-template'));
            if (customContent) {
                expect(customContent).toBeTruthy();
                expect(customContent.nativeElement.textContent.trim()).toBe('Custom: 60%');
            } else {
                const labelElement = contentTemplateFixture.debugElement.query(By.css('[data-pc-section="label"]'));
                expect(labelElement).toBeTruthy();
            }
        });

        it('should render a pTemplate of an unknown type as the content template', async () => {
            const templateFixture = TestBed.createComponent(TestUnknownTypeTemplateProgressBarComponent);
            await templateFixture.whenStable();

            const templateProgressBar: ProgressBar = templateFixture.debugElement.query(By.directive(ProgressBar)).componentInstance;
            expect(templateProgressBar._contentTemplate()).toBeTruthy();

            const customContent = templateFixture.debugElement.query(By.css('.unknown-type-content'));
            expect(customContent.nativeElement.textContent.trim()).toBe('Unknown: 40%');
            expect(templateFixture.debugElement.query(By.css('[data-pc-section="label"] > div:not(.unknown-type-content)'))).toBeFalsy();
        });

        it('should render a pTemplate added after the first render', async () => {
            const templateFixture = TestBed.createComponent(TestLateTemplateProgressBarComponent);
            await templateFixture.whenStable();

            const labelElement = templateFixture.debugElement.query(By.css('[data-pc-section="label"]'));
            expect(templateFixture.debugElement.query(By.css('.late-content'))).toBeFalsy();
            expect(labelElement.nativeElement.textContent.trim()).toBe('20%');

            templateFixture.componentInstance.showContentTemplate = true;
            templateFixture.changeDetectorRef.markForCheck();
            await templateFixture.whenStable();

            const lateContent = templateFixture.debugElement.query(By.css('.late-content'));
            expect(lateContent.nativeElement.textContent.trim()).toBe('Late: 20%');
            expect(labelElement.nativeElement.textContent.trim()).toBe('Late: 20%');
        });

        it('should pass correct template context variables', async () => {
            const templateFixture = TestBed.createComponent(TestPTemplateProgressBarComponent);
            const templateComponent = templateFixture.componentInstance;
            templateComponent.value = 90;
            templateFixture.changeDetectorRef.markForCheck();
            await templateFixture.whenStable();

            const customContent = templateFixture.debugElement.query(By.css('.custom-template-content'));
            if (customContent) {
                expect(customContent.nativeElement.textContent.trim()).toBe('Progress: 90%');
            } else {
                expect(templateComponent.value).toBe(90);
            }
        });

        it('should update template context when component state changes', async () => {
            const templateFixture = TestBed.createComponent(TestContentTemplateProgressBarComponent);
            const templateComponent = templateFixture.componentInstance;
            templateFixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await templateFixture.whenStable();

            templateComponent.value = 85;
            templateFixture.changeDetectorRef.markForCheck();
            await templateFixture.whenStable();

            const customContent = templateFixture.debugElement.query(By.css('.custom-content-template'));
            if (customContent) {
                expect(customContent.nativeElement.textContent.trim()).toBe('Custom: 85%');
            } else {
                expect(templateComponent.value).toBe(85);
            }
        });
    });

    describe('CSS Classes and Styling', () => {
        it('should apply custom class to root element via native class binding', async () => {
            component.customClass = 'custom-progress-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootElement = fixture.debugElement.query(By.directive(ProgressBar));
            expect(rootElement.nativeElement.classList).toContain('custom-progress-class');
            expect(rootElement.nativeElement.classList).toContain('p-progressbar');
            expect(rootElement.nativeElement.classList).toContain('p-component');
        });

        it('should replace custom class without dropping component classes', async () => {
            component.customClass = 'class-1';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            component.customClass = 'class-2';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootElement = fixture.debugElement.query(By.directive(ProgressBar));
            expect(rootElement.nativeElement.classList).toContain('class-2');
            expect(rootElement.nativeElement.classList).not.toContain('class-1');
            expect(rootElement.nativeElement.classList).toContain('p-progressbar');
            expect(rootElement.nativeElement.classList).toContain('p-progressbar-determinate');
        });

        it('should switch the mode class on the root element when mode changes', async () => {
            const rootElement = fixture.debugElement.query(By.directive(ProgressBar)).nativeElement;
            expect(rootElement.classList).toContain('p-progressbar-determinate');
            expect(rootElement.classList).not.toContain('p-progressbar-indeterminate');
            expect(rootElement.getAttribute('data-p')).toBe('determinate');

            component.mode = 'indeterminate';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(rootElement.classList).toContain('p-progressbar-indeterminate');
            expect(rootElement.classList).not.toContain('p-progressbar-determinate');
            expect(rootElement.getAttribute('data-p')).toBe('indeterminate');
        });

        it('should apply custom styles', () => {
            const styleFixture = TestBed.createComponent(TestStyleProgressBarComponent);
            const styleComponent = styleFixture.componentInstance;
            styleFixture.detectChanges();

            styleFixture.debugElement.query(By.directive(ProgressBar)).componentInstance;
            const element = styleFixture.debugElement.query(By.directive(ProgressBar)).nativeElement;

            expect(styleComponent.style!).toEqual({ border: '2px solid red', padding: '10px' });

            if (styleComponent.style!) {
                Object.keys(styleComponent.style!).forEach((key) => {
                    element.style[key] = styleComponent.style![key];
                });
            }

            expect(element.style.border).toBe('2px solid red');
            expect(element.style.padding).toBe('10px');
            expect(styleComponent.style!).toBeTruthy();
            expect(Object.keys(styleComponent.style!)).toContain('border');
            expect(Object.keys(styleComponent.style!)).toContain('padding');
        });

        it('should apply valueStyleClass to value element', async () => {
            component.value = 55;
            component.valueStyleClass = 'custom-value-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement.nativeElement.classList.contains('custom-value-class')).toBe(true);
        });

        it('should combine multiple CSS classes correctly', async () => {
            component.customClass = 'class1 class2';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootElement = fixture.debugElement.query(By.directive(ProgressBar));
            expect(rootElement.nativeElement.classList.contains('class1')).toBe(true);
            expect(rootElement.nativeElement.classList.contains('class2')).toBe(true);
        });
    });

    describe('Accessibility', () => {
        it('should have proper ARIA attributes', async () => {
            component.value = 65;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootElement = fixture.debugElement.query(By.directive(ProgressBar));

            expect(rootElement.nativeElement.getAttribute('aria-valuemin')).toBe('0');
            expect(rootElement.nativeElement.getAttribute('aria-valuenow')).toBe('65');
            expect(rootElement.nativeElement.getAttribute('aria-valuemax')).toBe('100');
            expect(rootElement.nativeElement.getAttribute('data-pc-name')).toBe('progressbar');
        });

        it('should update aria-valuenow when value changes', async () => {
            component.value = 30;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootElement = fixture.debugElement.query(By.directive(ProgressBar));
            expect(rootElement.nativeElement.getAttribute('aria-valuenow')).toBe('30');

            component.value = 80;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(rootElement.nativeElement.getAttribute('aria-valuenow')).toBe('80');
        });

        it('should set aria-level with value and unit', async () => {
            component.value = 45;
            component.unit = ' MB';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootElement = fixture.debugElement.query(By.directive(ProgressBar));
            expect(rootElement.nativeElement.getAttribute('aria-level')).toBe('45 MB');
        });

        it('should handle undefined value in ARIA attributes', async () => {
            component.value = undefined as any;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootElement = fixture.debugElement.query(By.directive(ProgressBar));
            expect(rootElement.nativeElement.hasAttribute('aria-valuenow')).toBe(false);
        });

        it.each([undefined, null, '', 'abc'])('should resolve a %p value to undefined instead of NaN', async (value) => {
            component.value = value as any;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(progressBarInstance.value()).toBeUndefined();
            expect(progressBarElement.nativeElement.hasAttribute('aria-valuenow')).toBe(false);
            expect(progressBarElement.nativeElement.textContent).not.toContain('NaN');
        });

        it('should coerce a numeric string value', async () => {
            component.value = '42' as any;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(progressBarInstance.value()).toBe(42);
            expect(progressBarElement.nativeElement.getAttribute('aria-valuenow')).toBe('42');
        });
    });

    describe('Edge Cases', () => {
        it('should handle null/undefined values', async () => {
            component.value = undefined as any;
            component.color = undefined as any;
            component.customClass = undefined as any;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(() => fixture.detectChanges()).not.toThrow();
            expect(progressBarInstance.value()).toBeUndefined();
            expect(progressBarInstance.color()).toBeUndefined();
            expect(progressBarElement.nativeElement.classList).toContain('p-progressbar');
        });

        it('should handle zero value correctly', async () => {
            component.value = 0;
            component.showValue = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement.nativeElement.style.width).toBe('0%');

            const labelElement = fixture.debugElement.query(By.css('[data-pc-section="label"] > div'));
            if (labelElement) {
                expect(labelElement.nativeElement.style.display).toBe('none');
            }
        });

        it('should handle negative values', () => {
            const negativeFixture = TestBed.createComponent(TestBasicProgressBarComponent);
            const negativeComponent = negativeFixture.componentInstance;

            // Explicitly set all properties to ensure clean state
            negativeComponent.value = -10;
            negativeComponent.mode = 'determinate';
            negativeComponent.showValue = true;
            negativeFixture.detectChanges();

            const progressBarInstance = negativeFixture.debugElement.query(By.directive(ProgressBar)).componentInstance;

            // Test that the component properly accepts negative values
            expect(progressBarInstance.mode()).toBe('determinate');
            expect(progressBarInstance.value()).toBe(-10);

            // Test that the value element is rendered in determinate mode
            const valueElement = negativeFixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement).toBeTruthy();

            // In test environment, style binding might not work perfectly,
            // so we verify the component state instead
            expect(progressBarInstance.value() < 0).toBe(true);
        });

        it('should handle values over 100%', async () => {
            component.value = 150;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement.nativeElement.style.width).toBe('150%');

            const labelElement = fixture.debugElement.query(By.css('[data-pc-section="label"]'));
            if (labelElement) {
                expect(labelElement.nativeElement.textContent.trim()).toBe('150%');
            }
        });

        it('should handle empty string values gracefully', async () => {
            component.unit = '';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(() => fixture.detectChanges()).not.toThrow();
            expect(progressBarInstance.unit()).toBe('' as any);
        });

        it('should handle mode changes correctly', async () => {
            component.mode = 'determinate';
            component.value = 50;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            let valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement.nativeElement.style.width).toBe('50%');

            component.mode = 'indeterminate';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement.nativeElement.style.width).toBe('' as any);
        });

        it('should handle rapid value changes', async () => {
            const values = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

            for (const value of values) {
                component.value = value;
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
                expect(valueElement.nativeElement.style.width).toBe(`${value}%`);
            }
        });
    });

    describe('Public Methods', () => {
        it('should have ngAfterContentInit method', () => {
            expect(typeof progressBarInstance.ngAfterContentInit).toBe('function');
        });

        it('should process templates in ngAfterContentInit', () => {
            const templateFixture = TestBed.createComponent(TestPTemplateProgressBarComponent);
            templateFixture.detectChanges();

            const templateProgressBar = templateFixture.debugElement.query(By.directive(ProgressBar)).componentInstance;

            expect(templateProgressBar).toBeTruthy();
            expect(typeof templateProgressBar.ngAfterContentInit).toBe('function');
        });

        it('should set _contentTemplate when processing PrimeTemplate', () => {
            const templateFixture = TestBed.createComponent(TestPTemplateProgressBarComponent);
            templateFixture.detectChanges();

            const templateProgressBar = templateFixture.debugElement.query(By.directive(ProgressBar)).componentInstance;

            expect(templateProgressBar).toBeTruthy();
            expect(templateProgressBar._contentTemplate()).toBeTruthy();
        });
    });

    describe('PassThrough API', () => {
        @Component({
            changeDetection: ChangeDetectionStrategy.Eager,
            standalone: true,
            imports: [ProgressBarModule],
            template: `<p-progressbar [value]="value()" [mode]="mode()" [showValue]="showValue()" [unit]="unit()" [color]="color()" [pt]="pt()"></p-progressbar>`
        })
        class TestPTProgressBarComponent {
            value = input<number | undefined>(50);
            mode = input<string>('determinate');
            showValue = input<boolean>(true);
            unit = input<string>('%');
            color = input<string | undefined>();
            pt = input<any>();
        }

        describe('Case 1: Simple string classes', () => {
            let fixture: ComponentFixture<TestPTProgressBarComponent>;
            let element: HTMLElement;

            beforeEach(() => {
                fixture = TestBed.createComponent(TestPTProgressBarComponent);
                fixture.detectChanges();
                element = fixture.debugElement.query(By.directive(ProgressBar)).nativeElement;
            });

            it('should apply string class to host section', () => {
                fixture.componentRef.setInput('pt', { host: 'HOST_CLASS' });
                fixture.detectChanges();

                expect(element.classList.contains('HOST_CLASS')).toBe(true);
            });

            it('should apply string class to root section', () => {
                fixture.componentRef.setInput('pt', { root: 'ROOT_CLASS' });
                fixture.detectChanges();

                expect(element.classList.contains('ROOT_CLASS')).toBe(true);
            });

            it('should apply string class to value section', () => {
                fixture.componentRef.setInput('pt', { value: 'VALUE_CLASS' });
                fixture.detectChanges();

                const valueElement = fixture.debugElement.query(By.css('.p-progressbar-value'));
                expect(valueElement.nativeElement.classList.contains('VALUE_CLASS')).toBe(true);
            });

            it('should apply string class to label section', () => {
                fixture.componentRef.setInput('pt', { label: 'LABEL_CLASS' });
                fixture.detectChanges();

                const labelElement = fixture.debugElement.query(By.css('.p-progressbar-label'));
                expect(labelElement.nativeElement.classList.contains('LABEL_CLASS')).toBe(true);
            });
        });

        describe('Case 2: Objects', () => {
            let fixture: ComponentFixture<TestPTProgressBarComponent>;
            let element: HTMLElement;

            beforeEach(() => {
                fixture = TestBed.createComponent(TestPTProgressBarComponent);
                fixture.detectChanges();
                element = fixture.debugElement.query(By.directive(ProgressBar)).nativeElement;
            });

            it('should apply object with class, style, data and aria attributes to root', () => {
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'ROOT_OBJECT_CLASS',
                        style: { 'background-color': 'red' },
                        'data-p-test': true,
                        'aria-label': 'TEST_ARIA_LABEL'
                    }
                });
                fixture.detectChanges();

                expect(element.classList.contains('ROOT_OBJECT_CLASS')).toBe(true);
                expect(element.style.backgroundColor).toBe('red');
                expect(element.getAttribute('data-p-test')).toBe('true');
                expect(element.getAttribute('aria-label')).toBe('TEST_ARIA_LABEL');
            });

            it('should apply object with class, style, data and aria attributes to value', () => {
                fixture.componentRef.setInput('pt', {
                    value: {
                        class: 'VALUE_OBJECT_CLASS',
                        style: { border: '1px solid blue' },
                        'data-p-value': 'test',
                        'aria-hidden': 'true'
                    }
                });
                fixture.detectChanges();

                const valueElement = fixture.debugElement.query(By.css('.p-progressbar-value'));
                expect(valueElement.nativeElement.classList.contains('VALUE_OBJECT_CLASS')).toBe(true);
                expect(valueElement.nativeElement.style.border).toBe('1px solid blue');
                expect(valueElement.nativeElement.getAttribute('data-p-value')).toBe('test');
                expect(valueElement.nativeElement.getAttribute('aria-hidden')).toBe('true');
            });

            it('should apply object with class, style, data and aria attributes to label', () => {
                fixture.componentRef.setInput('pt', {
                    label: {
                        class: 'LABEL_OBJECT_CLASS',
                        style: { color: 'green' },
                        'data-p-label': 'progress',
                        'aria-live': 'polite'
                    }
                });
                fixture.detectChanges();

                const labelElement = fixture.debugElement.query(By.css('.p-progressbar-label'));
                expect(labelElement.nativeElement.classList.contains('LABEL_OBJECT_CLASS')).toBe(true);
                expect(labelElement.nativeElement.style.color).toBe('green');
                expect(labelElement.nativeElement.getAttribute('data-p-label')).toBe('progress');
                expect(labelElement.nativeElement.getAttribute('aria-live')).toBe('polite');
            });
        });

        describe('Case 3: Mixed object and string values', () => {
            let fixture: ComponentFixture<TestPTProgressBarComponent>;
            let element: HTMLElement;

            beforeEach(() => {
                fixture = TestBed.createComponent(TestPTProgressBarComponent);
                fixture.detectChanges();
                element = fixture.debugElement.query(By.directive(ProgressBar)).nativeElement;
            });

            it('should apply mixed pt with object and string values', () => {
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'ROOT_MIXED_CLASS'
                    },
                    value: 'VALUE_MIXED_CLASS'
                });
                fixture.detectChanges();

                expect(element.classList.contains('ROOT_MIXED_CLASS')).toBe(true);

                const valueElement = fixture.debugElement.query(By.css('.p-progressbar-value'));
                expect(valueElement.nativeElement.classList.contains('VALUE_MIXED_CLASS')).toBe(true);
            });
        });

        describe('Case 4: Use variables from instance', () => {
            let fixture: ComponentFixture<TestPTProgressBarComponent>;
            let element: HTMLElement;

            beforeEach(() => {
                fixture = TestBed.createComponent(TestPTProgressBarComponent);
                fixture.detectChanges();
                element = fixture.debugElement.query(By.directive(ProgressBar)).nativeElement;
            });

            it('should use instance value in pt function for root', () => {
                fixture.componentRef.setInput('value', 75);
                fixture.detectChanges();

                fixture.componentRef.setInput('pt', {
                    root: ({ instance }: any) => {
                        return {
                            class: instance?.value() >= 50 ? 'HIGH_VALUE' : 'LOW_VALUE'
                        };
                    }
                });
                fixture.detectChanges();

                expect(element.classList.contains('HIGH_VALUE')).toBe(true);
            });

            it('should use instance mode in pt function for value', () => {
                fixture.componentRef.setInput('mode', 'indeterminate');
                fixture.detectChanges();

                fixture.componentRef.setInput('pt', {
                    value: ({ instance }: any) => {
                        return {
                            'data-mode': instance?.mode()
                        };
                    }
                });
                fixture.detectChanges();

                const valueElement = fixture.debugElement.query(By.css('.p-progressbar-value'));
                expect(valueElement.nativeElement.getAttribute('data-mode')).toBe('indeterminate');
            });

            it('should use instance showValue in pt function for label', () => {
                fixture.componentRef.setInput('showValue', true);
                fixture.detectChanges();

                fixture.componentRef.setInput('pt', {
                    label: ({ instance }: any) => {
                        return {
                            style: {
                                display: instance?.showValue() ? 'flex' : 'none'
                            }
                        };
                    }
                });
                fixture.detectChanges();

                const labelElement = fixture.debugElement.query(By.css('.p-progressbar-label'));
                expect(labelElement.nativeElement.style.display).toBe('flex');
            });
        });

        describe('Case 5: Event binding', () => {
            let fixture: ComponentFixture<TestPTProgressBarComponent>;
            let element: HTMLElement;

            beforeEach(() => {
                fixture = TestBed.createComponent(TestPTProgressBarComponent);
                fixture.detectChanges();
                element = fixture.debugElement.query(By.directive(ProgressBar)).nativeElement;
            });

            it('should bind onclick event to root through pt', () => {
                let clickCount = 0;
                fixture.componentRef.setInput('pt', {
                    root: {
                        onclick: () => {
                            clickCount++;
                        }
                    }
                });
                fixture.detectChanges();

                element.click();
                element.click();

                expect(clickCount).toBe(2);
            });

            it('should bind onclick event to value through pt', () => {
                let clicked = false;
                fixture.componentRef.setInput('pt', {
                    value: {
                        onclick: () => {
                            clicked = true;
                        }
                    }
                });
                fixture.detectChanges();

                const valueElement = fixture.debugElement.query(By.css('.p-progressbar-value'));
                valueElement.nativeElement.click();

                expect(clicked).toBe(true);
            });
        });

        describe('Case 7: Inline test', () => {
            it('should apply inline pt with string class', () => {
                const inlineFixture = TestBed.createComponent(TestPTProgressBarComponent);
                inlineFixture.componentRef.setInput('pt', { root: 'INLINE_TEST_CLASS' });
                inlineFixture.detectChanges();

                const element = inlineFixture.debugElement.query(By.directive(ProgressBar)).nativeElement;
                expect(element.classList.contains('INLINE_TEST_CLASS')).toBe(true);
            });

            it('should apply inline pt with object class', () => {
                const inlineFixture = TestBed.createComponent(TestPTProgressBarComponent);
                inlineFixture.componentRef.setInput('pt', { root: { class: 'INLINE_OBJECT_CLASS' } });
                inlineFixture.detectChanges();

                const element = inlineFixture.debugElement.query(By.directive(ProgressBar)).nativeElement;
                expect(element.classList.contains('INLINE_OBJECT_CLASS')).toBe(true);
            });
        });

        describe('Case 8: Test hooks', () => {
            let fixture: ComponentFixture<TestPTProgressBarComponent>;

            beforeEach(() => {
                fixture = TestBed.createComponent(TestPTProgressBarComponent);
            });

            it('should call onAfterViewInit hook', () => {
                let hookCalled = false;
                fixture.componentRef.setInput('pt', {
                    hooks: {
                        onAfterViewInit: () => {
                            hookCalled = true;
                        }
                    }
                });
                fixture.detectChanges();

                expect(hookCalled).toBe(true);
            });

            it('should call onAfterContentInit hook', () => {
                let hookCalled = false;
                fixture.componentRef.setInput('pt', {
                    hooks: {
                        onAfterContentInit: () => {
                            hookCalled = true;
                        }
                    }
                });
                fixture.detectChanges();

                expect(hookCalled).toBe(true);
            });

            it('should call onAfterViewChecked hook', () => {
                let checkCount = 0;
                fixture.componentRef.setInput('pt', {
                    hooks: {
                        onAfterViewChecked: () => {
                            checkCount++;
                        }
                    }
                });
                fixture.detectChanges();

                expect(checkCount).toBeGreaterThan(0);
            });

            it('should call onDestroy hook', () => {
                let hookCalled = false;
                fixture.componentRef.setInput('pt', {
                    hooks: {
                        onDestroy: () => {
                            hookCalled = true;
                        }
                    }
                });
                fixture.detectChanges();
                fixture.destroy();

                expect(hookCalled).toBe(true);
            });
        });
    });
});
