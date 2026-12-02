import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { PrimeTemplate, SharedModule } from '@openng/optimus-ui/api';
import { GalleriaResponsiveOptions } from '@openng/optimus-ui/types/galleria';
import { Galleria, GalleriaContent, GalleriaItem, GalleriaModule, GalleriaThumbnails } from './galleria';

import { provideNoopAnimations } from '@angular/platform-browser/animations';
// Mock data for testing
const mockImages = [
    { itemImageSrc: 'https://primefaces.org/cdn/primeng/images/galleria/galleria1.jpg', thumbnailImageSrc: 'https://primefaces.org/cdn/primeng/images/galleria/galleria1s.jpg', alt: 'Image 1', title: 'Title 1' },
    { itemImageSrc: 'https://primefaces.org/cdn/primeng/images/galleria/galleria2.jpg', thumbnailImageSrc: 'https://primefaces.org/cdn/primeng/images/galleria/galleria2s.jpg', alt: 'Image 2', title: 'Title 2' },
    { itemImageSrc: 'https://primefaces.org/cdn/primeng/images/galleria/galleria3.jpg', thumbnailImageSrc: 'https://primefaces.org/cdn/primeng/images/galleria/galleria3s.jpg', alt: 'Image 3', title: 'Title 3' },
    { itemImageSrc: 'https://primefaces.org/cdn/primeng/images/galleria/galleria4.jpg', thumbnailImageSrc: 'https://primefaces.org/cdn/primeng/images/galleria/galleria4s.jpg', alt: 'Image 4', title: 'Title 4' },
    { itemImageSrc: 'https://primefaces.org/cdn/primeng/images/galleria/galleria5.jpg', thumbnailImageSrc: 'https://primefaces.org/cdn/primeng/images/galleria/galleria5s.jpg', alt: 'Image 5', title: 'Title 5' }
];

// Test Components for different scenarios
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-galleria
            [value]="images"
            [activeIndex]="activeIndex"
            [fullScreen]="fullScreen"
            [id]="id"
            [numVisible]="numVisible"
            [responsiveOptions]="responsiveOptions"
            [showItemNavigators]="showItemNavigators"
            [showThumbnailNavigators]="showThumbnailNavigators"
            [showItemNavigatorsOnHover]="showItemNavigatorsOnHover"
            [changeItemOnIndicatorHover]="changeItemOnIndicatorHover"
            [circular]="circular"
            [autoPlay]="autoPlay"
            [shouldStopAutoplayByClick]="shouldStopAutoplayByClick"
            [transitionInterval]="transitionInterval"
            [showThumbnails]="showThumbnails"
            [thumbnailsPosition]="thumbnailsPosition"
            [verticalThumbnailViewPortHeight]="verticalThumbnailViewPortHeight"
            [showIndicators]="showIndicators"
            [showIndicatorsOnItem]="showIndicatorsOnItem"
            [indicatorsPosition]="indicatorsPosition"
            [baseZIndex]="baseZIndex"
            [maskClass]="maskClass"
            [containerClass]="containerClass"
            [containerStyle]="containerStyle"
            [visible]="visible"
            (activeIndexChange)="onActiveIndexChange($event)"
            (visibleChange)="onVisibleChange($event)"
        >
            <ng-template #item let-item>
                <img [src]="item.itemImageSrc" [alt]="item.alt" class="test-item-image" />
            </ng-template>
            <ng-template #thumbnail let-item>
                <img [src]="item.thumbnailImageSrc" [alt]="item.alt" class="test-thumbnail-image" />
            </ng-template>
        </p-galleria>
    `
})
class TestBasicGalleriaComponent {
    images: any[] = mockImages;
    activeIndex: number = 0;
    fullScreen: boolean = false;
    id: string | undefined;
    numVisible: number = 3;
    responsiveOptions: GalleriaResponsiveOptions[] | undefined;
    showItemNavigators: boolean = false;
    showThumbnailNavigators: boolean = true;
    showItemNavigatorsOnHover: boolean = false;
    changeItemOnIndicatorHover: boolean = false;
    circular: boolean = false;
    autoPlay: boolean = false;
    shouldStopAutoplayByClick: boolean = true;
    transitionInterval: number = 4000;
    showThumbnails: boolean = true;
    thumbnailsPosition: 'bottom' | 'top' | 'left' | 'right' | undefined = 'bottom';
    verticalThumbnailViewPortHeight: string = '300px';
    showIndicators: boolean = false;
    showIndicatorsOnItem: boolean = false;
    indicatorsPosition: 'bottom' | 'top' | 'left' | 'right' | undefined = 'bottom';
    baseZIndex: number = 0;
    maskClass: string | undefined;
    containerClass: string | undefined;
    containerStyle: { [klass: string]: any } | null | undefined;
    visible: boolean = false;

    // Event handlers
    activeIndexChangeEvent: number | undefined;
    visibleChangeEvent: boolean | undefined;

    onActiveIndexChange(index: number) {
        this.activeIndexChangeEvent = index;
    }

    onVisibleChange(visible: boolean) {
        this.visibleChangeEvent = visible;
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-galleria [value]="images" [fullScreen]="true" [visible]="true">
            <ng-template #item let-item>
                <img [src]="item.itemImageSrc" [alt]="item.alt" class="fullscreen-item" />
            </ng-template>
            <ng-template #thumbnail let-item>
                <img [src]="item.thumbnailImageSrc" [alt]="item.alt" class="fullscreen-thumbnail" />
            </ng-template>
        </p-galleria>
    `
})
class TestFullScreenGalleriaComponent {
    images: any[] = mockImages;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-galleria [value]="images" [autoPlay]="true" [circular]="true" [transitionInterval]="1000">
            <ng-template #item let-item>
                <img [src]="item.itemImageSrc" [alt]="item.alt" class="autoplay-item" />
            </ng-template>
        </p-galleria>
    `
})
class TestAutoPlayGalleriaComponent {
    images: any[] = mockImages;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-galleria [value]="images" [responsiveOptions]="responsiveOptions">
            <ng-template #item let-item>
                <img [src]="item.itemImageSrc" [alt]="item.alt" class="responsive-item" />
            </ng-template>
        </p-galleria>
    `
})
class TestResponsiveGalleriaComponent {
    images: any[] = mockImages;
    responsiveOptions: GalleriaResponsiveOptions[] = [
        { breakpoint: '1024px', numVisible: 3 },
        { breakpoint: '768px', numVisible: 2 },
        { breakpoint: '560px', numVisible: 1 }
    ];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-galleria [value]="images" [showIndicators]="true" [showThumbnails]="false">
            <ng-template #item let-item>
                <img [src]="item.itemImageSrc" [alt]="item.alt" class="indicator-item" />
            </ng-template>
        </p-galleria>
    `
})
class TestIndicatorsGalleriaComponent {
    images: any[] = mockImages;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-galleria [value]="images" [numVisible]="3">
            <ng-template #header>
                <div class="custom-header">Gallery Header</div>
            </ng-template>
            <ng-template #item let-item>
                <div class="template-item">Item: {{ item?.title || 'Test Item' }}</div>
            </ng-template>
            <ng-template #thumbnail let-item>
                <div class="template-thumbnail">Thumb: {{ item?.title || 'Test Thumb' }}</div>
            </ng-template>
            <ng-template #footer>
                <div class="custom-footer">Gallery Footer</div>
            </ng-template>
            <ng-template #caption let-item>
                <div class="custom-caption">{{ item?.title || 'Test Caption' }}</div>
            </ng-template>
        </p-galleria>
    `
})
class TestTemplateGalleriaComponent {
    images: any[] = mockImages;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-galleria [value]="images" [activeIndex]="activeIndex">
            <ng-template pTemplate="header">
                <div class="ptemplate-header">PTemplate Header</div>
            </ng-template>
            <ng-template let-item pTemplate="item">
                <img [src]="item.itemImageSrc" [alt]="item.alt" class="ptemplate-item" />
            </ng-template>
            <ng-template let-item pTemplate="thumbnail">
                <img [src]="item.thumbnailImageSrc" [alt]="item.alt" class="ptemplate-thumbnail" />
            </ng-template>
            <ng-template pTemplate="footer">
                <div class="ptemplate-footer">PTemplate Footer</div>
            </ng-template>
        </p-galleria>
    `
})
class TestPTemplateGalleriaComponent {
    images: any[] = mockImages;
    activeIndex: number = 0;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-galleria [value]="images">
            <ng-template pTemplate="header">
                <div class="mixed-header">Header</div>
            </ng-template>
            <ng-template #item let-item>
                <img [src]="item.itemImageSrc" [alt]="item.alt" class="mixed-item" />
            </ng-template>
            <ng-template #thumbnail let-item>
                <img [src]="item.thumbnailImageSrc" [alt]="item.alt" class="mixed-thumbnail" />
            </ng-template>
            <ng-template #caption let-item>
                <div class="mixed-caption">{{ item.title }}</div>
            </ng-template>
        </p-galleria>
    `
})
class TestMixedTemplateGalleriaComponent {
    images: any[] = mockImages;
}

describe('Galleria', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [CommonModule, GalleriaModule, SharedModule, PrimeTemplate],
            declarations: [
                TestBasicGalleriaComponent,
                TestFullScreenGalleriaComponent,
                TestAutoPlayGalleriaComponent,
                TestResponsiveGalleriaComponent,
                TestIndicatorsGalleriaComponent,
                TestTemplateGalleriaComponent,
                TestPTemplateGalleriaComponent,
                TestMixedTemplateGalleriaComponent
            ],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
    });

    describe('Component Initialization', () => {
        let fixture: ComponentFixture<TestBasicGalleriaComponent>;
        let component: TestBasicGalleriaComponent;
        let galleriaInstance: Galleria;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicGalleriaComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const galleriaEl = fixture.debugElement.query(By.css('p-galleria'));
            galleriaInstance = galleriaEl.componentInstance as Galleria;
        });

        it('should create the component', () => {
            expect(component).toBeTruthy();
            expect(galleriaInstance).toBeTruthy();
        });

        it('should have default values', () => {
            expect(galleriaInstance.activeIndex()).toBe(0);
            expect(galleriaInstance.fullScreen()).toBe(false);
            expect(galleriaInstance.numVisible()).toBe(3);
            expect(galleriaInstance.showItemNavigators()).toBe(false);
            expect(galleriaInstance.showThumbnailNavigators()).toBe(true);
            expect(galleriaInstance.showItemNavigatorsOnHover()).toBe(false);
            expect(galleriaInstance.changeItemOnIndicatorHover()).toBe(false);
            expect(galleriaInstance.circular()).toBe(false);
            expect(galleriaInstance.autoPlay()).toBe(false);
            expect(galleriaInstance.shouldStopAutoplayByClick()).toBe(true);
            expect(galleriaInstance.transitionInterval()).toBe(4000);
            expect(galleriaInstance.showThumbnails()).toBe(true);
            expect(galleriaInstance.thumbnailsPosition()).toBe('bottom');
            expect(galleriaInstance.verticalThumbnailViewPortHeight()).toBe('300px');
            expect(galleriaInstance.showIndicators()).toBe(false);
            expect(galleriaInstance.showIndicatorsOnItem()).toBe(false);
            expect(galleriaInstance.indicatorsPosition()).toBe('bottom');
            expect(galleriaInstance.baseZIndex()).toBe(0);
            expect(galleriaInstance.visible()).toBe(false);
        });

        it('should accept input values', async () => {
            component.activeIndex = 2;
            component.fullScreen = true;
            component.numVisible = 5;
            component.showItemNavigators = true;
            component.circular = true;
            component.autoPlay = true;
            component.transitionInterval = 2000;
            component.showIndicators = true;
            component.baseZIndex = 1000;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(galleriaInstance.activeIndex()).toBe(2);
            expect(galleriaInstance.fullScreen()).toBe(true);
            expect(galleriaInstance.numVisible()).toBe(5);
            expect(galleriaInstance.showItemNavigators()).toBe(true);
            expect(galleriaInstance.circular()).toBe(true);
            expect(galleriaInstance.autoPlay()).toBe(true);
            expect(galleriaInstance.transitionInterval()).toBe(2000);
            expect(galleriaInstance.showIndicators()).toBe(true);
            expect(galleriaInstance.baseZIndex()).toBe(1000);
        });

        it('should initialize with value array', () => {
            expect(galleriaInstance.value()).toEqual(mockImages);
            expect(galleriaInstance.value()?.length).toBe(5);
        });

        it('should set numVisibleLimit when value length is less than numVisible', async () => {
            component.images = mockImages.slice(0, 2); // Only 2 images
            component.numVisible = 5; // Want to show 5
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(galleriaInstance.numVisibleLimit()).toBe(2);
        });
    });

    describe('Public Methods and Properties', () => {
        let fixture: ComponentFixture<TestBasicGalleriaComponent>;
        let component: TestBasicGalleriaComponent;
        let galleriaInstance: Galleria;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicGalleriaComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const galleriaEl = fixture.debugElement.query(By.css('p-galleria'));
            galleriaInstance = galleriaEl.componentInstance as Galleria;
        });

        it('should handle activeIndex getter and setter', () => {
            galleriaInstance.activeIndex.set(3);
            expect(galleriaInstance.activeIndex()).toBe(3);
        });

        it('should handle visible getter and setter', () => {
            galleriaInstance.visible.set(true);
            expect(galleriaInstance.visible()).toBe(true);
            expect(galleriaInstance.maskVisible()).toBe(true);
        });

        it('should handle mask visibility correctly', () => {
            expect(galleriaInstance.maskVisible()).toBe(false);

            galleriaInstance.visible.set(true);
            expect(galleriaInstance.maskVisible()).toBe(true);
        });
    });

    describe('Event Handling', () => {
        let fixture: ComponentFixture<TestBasicGalleriaComponent>;
        let component: TestBasicGalleriaComponent;
        let galleriaInstance: Galleria;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicGalleriaComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const galleriaEl = fixture.debugElement.query(By.css('p-galleria'));
            galleriaInstance = galleriaEl.componentInstance as Galleria;
        });

        it('should emit activeIndexChange event', () => {
            vi.spyOn(component, 'onActiveIndexChange').mockImplementation(() => {});

            galleriaInstance.onActiveItemChange(2);

            expect(component.onActiveIndexChange).toHaveBeenCalledWith(2);
            expect(galleriaInstance.activeIndex()).toBe(2);
        });

        it('should not emit activeIndexChange if index is same', () => {
            galleriaInstance.activeIndex.set(1);
            const activeIndexChange = vi.fn();
            galleriaInstance.activeIndex.subscribe(activeIndexChange);

            galleriaInstance.onActiveItemChange(1);

            expect(activeIndexChange).not.toHaveBeenCalled();
        });

        it('should emit visibleChange event', () => {
            vi.spyOn(component, 'onVisibleChange').mockImplementation(() => {});
            galleriaInstance.visible.set(true);

            galleriaInstance.onMaskHide();

            expect(component.onVisibleChange).toHaveBeenLastCalledWith(false);
            expect(galleriaInstance.visible()).toBe(false);
        });

        it('should not emit visibleChange when the mask is hidden while already hidden', () => {
            const visibleChange = vi.fn();
            galleriaInstance.visible.subscribe(visibleChange);

            galleriaInstance.onMaskHide();

            expect(visibleChange).not.toHaveBeenCalled();
        });

        it('should handle onMaskHide with event target check', () => {
            const mockEvent = {
                target: document.createElement('div'),
                currentTarget: document.createElement('div')
            } as any;

            galleriaInstance.visible.set(true);
            const visibleChange = vi.fn();
            galleriaInstance.visible.subscribe(visibleChange);

            // Different target and currentTarget - should not hide
            galleriaInstance.onMaskHide(mockEvent);
            expect(visibleChange).not.toHaveBeenCalled();

            // Same target and currentTarget - should hide
            mockEvent.target = mockEvent.currentTarget;
            galleriaInstance.onMaskHide(mockEvent);
            expect(visibleChange).toHaveBeenCalledWith(false);
        });
    });

    describe('Full Screen Mode', () => {
        let fixture: ComponentFixture<TestFullScreenGalleriaComponent>;
        let component: TestFullScreenGalleriaComponent;
        let galleriaInstance: Galleria;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestFullScreenGalleriaComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const galleriaEl = fixture.debugElement.query(By.css('p-galleria'));
            galleriaInstance = galleriaEl.componentInstance as Galleria;
        });

        it('should enable fullScreen mode', () => {
            expect(galleriaInstance.fullScreen()).toBe(true);
        });

        it('should show mask when in fullScreen and visible', () => {
            expect(galleriaInstance.visible()).toBe(true);
            expect(galleriaInstance.maskVisible()).toBe(true);
        });

        it('should render fullScreen template structure', () => {
            const mask = fixture.debugElement.query(By.css('[role="dialog"]'));
            expect(mask).toBeTruthy();
            expect(mask.nativeElement.getAttribute('aria-modal')).toBe('true');
        });
    });

    describe('Auto Play Functionality', () => {
        let fixture: ComponentFixture<TestAutoPlayGalleriaComponent>;
        let component: TestAutoPlayGalleriaComponent;
        let galleriaInstance: Galleria;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestAutoPlayGalleriaComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const galleriaEl = fixture.debugElement.query(By.css('p-galleria'));
            galleriaInstance = galleriaEl.componentInstance as Galleria;
        });

        it('should enable autoPlay mode', () => {
            expect(galleriaInstance.autoPlay()).toBe(true);
            expect(galleriaInstance.circular()).toBe(true);
            expect(galleriaInstance.transitionInterval()).toBe(1000);
        });

        it('should have shouldStopAutoplayByClick enabled by default', () => {
            expect(galleriaInstance.shouldStopAutoplayByClick()).toBe(true);
        });
    });

    describe('Responsive Options', () => {
        let fixture: ComponentFixture<TestResponsiveGalleriaComponent>;
        let component: TestResponsiveGalleriaComponent;
        let galleriaInstance: Galleria;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestResponsiveGalleriaComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const galleriaEl = fixture.debugElement.query(By.css('p-galleria'));
            galleriaInstance = galleriaEl.componentInstance as Galleria;
        });

        it('should accept responsive options', () => {
            expect(galleriaInstance.responsiveOptions()).toEqual(component.responsiveOptions);
            expect(galleriaInstance.responsiveOptions()?.length).toBe(3);
        });

        it('should have correct breakpoints and numVisible values', () => {
            const options = galleriaInstance.responsiveOptions()!;
            expect(options[0].breakpoint).toBe('1024px');
            expect(options[0].numVisible).toBe(3);
            expect(options[1].breakpoint).toBe('768px');
            expect(options[1].numVisible).toBe(2);
            expect(options[2].breakpoint).toBe('560px');
            expect(options[2].numVisible).toBe(1);
        });
    });

    describe('Indicators Mode', () => {
        let fixture: ComponentFixture<TestIndicatorsGalleriaComponent>;
        let component: TestIndicatorsGalleriaComponent;
        let galleriaInstance: Galleria;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestIndicatorsGalleriaComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const galleriaEl = fixture.debugElement.query(By.css('p-galleria'));
            galleriaInstance = galleriaEl.componentInstance as Galleria;
        });

        it('should enable indicators and disable thumbnails', () => {
            expect(galleriaInstance.showIndicators()).toBe(true);
            expect(galleriaInstance.showThumbnails()).toBe(false);
        });

        it('should use default indicator position', () => {
            expect(galleriaInstance.indicatorsPosition()).toBe('bottom');
            expect(galleriaInstance.showIndicatorsOnItem()).toBe(false);
        });
    });

    describe('Template Content Projection - #template approach', () => {
        let fixture: ComponentFixture<TestTemplateGalleriaComponent>;
        let component: TestTemplateGalleriaComponent;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestTemplateGalleriaComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();
        });

        it('should render custom header template', () => {
            const headerContent = fixture.debugElement.query(By.css('.custom-header'));
            expect(headerContent.nativeElement.textContent).toContain('Gallery Header');

            // Add explicit expectation to avoid "no expectations" warning
            expect(fixture.componentInstance).toBeTruthy();
        });

        it('should render custom footer template', () => {
            const footerContent = fixture.debugElement.query(By.css('.custom-footer'));
            expect(footerContent.nativeElement.textContent).toContain('Gallery Footer');
        });

        it('should render custom caption template', () => {
            const captionContent = fixture.debugElement.query(By.css('.custom-caption'));
            expect(captionContent.nativeElement.textContent).toBeTruthy();
        });

        it('should render item template for images', () => {
            const itemElements = fixture.debugElement.queryAll(By.css('.template-item'));
            expect(itemElements.length).toBeGreaterThan(0);
            expect(itemElements[0].nativeElement.textContent).toContain('Item');
        });

        it('should render thumbnail template for thumbnails', () => {
            const thumbnailElements = fixture.debugElement.queryAll(By.css('.template-thumbnail'));
            expect(thumbnailElements.length).toBeGreaterThan(0);
            expect(thumbnailElements[0].nativeElement.textContent).toContain('Thumb');
        });
    });

    describe('Template Content Projection - pTemplate approach', () => {
        let fixture: ComponentFixture<TestPTemplateGalleriaComponent>;
        let component: TestPTemplateGalleriaComponent;
        let galleriaInstance: Galleria;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestPTemplateGalleriaComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const galleriaEl = fixture.debugElement.query(By.css('p-galleria'));
            galleriaInstance = galleriaEl.componentInstance as Galleria;
        });

        it('should process pTemplate correctly', () => {
            expect(galleriaInstance.headerFacet()).toBeDefined();
            expect(galleriaInstance.footerFacet()).toBeDefined();
            expect(galleriaInstance.itemTemplate()).toBeDefined();
            expect(galleriaInstance.thumbnailTemplate()).toBeDefined();
        });

        it('should render pTemplate content', () => {
            const ptemplateHeader = fixture.debugElement.query(By.css('.ptemplate-header'));
            const ptemplateFooter = fixture.debugElement.query(By.css('.ptemplate-footer'));

            // pTemplate content might not be rendered in test environment
            expect(ptemplateHeader.nativeElement.textContent).toContain('PTemplate Header');
            expect(ptemplateFooter.nativeElement.textContent).toContain('PTemplate Footer');
        });

        it('should process all template types', () => {
            expect(galleriaInstance.indicatorFacet()).toBeUndefined();
            expect(galleriaInstance.captionFacet()).toBeUndefined();
            expect(galleriaInstance.closeIconTemplate()).toBeUndefined();
            expect(galleriaInstance.itemPreviousIconTemplate()).toBeUndefined();
            expect(galleriaInstance.itemNextIconTemplate()).toBeUndefined();
            expect(galleriaInstance.previousThumbnailIconTemplate()).toBeUndefined();
            expect(galleriaInstance.nextThumbnailIconTemplate()).toBeUndefined();
        });

        it('should render the pTemplate header, footer, item and thumbnail content', () => {
            expect(fixture.debugElement.query(By.css('.ptemplate-header'))).toBeTruthy();
            expect(fixture.debugElement.query(By.css('.ptemplate-footer'))).toBeTruthy();
            expect(fixture.debugElement.query(By.css('.ptemplate-item')).nativeElement.getAttribute('alt')).toBe('Image 1');
            expect(fixture.debugElement.queryAll(By.css('.ptemplate-thumbnail')).length).toBe(mockImages.length);
        });

        it('should render the pTemplate item matching activeIndex', async () => {
            component.activeIndex = 2;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(fixture.debugElement.query(By.css('.ptemplate-item')).nativeElement.getAttribute('alt')).toBe('Image 3');
        });

        it('should render a #indicator template next to a pTemplate', async () => {
            TestBed.resetTestingModule();
            TestBed.configureTestingModule({ imports: [GalleriaQueryApiHostComponent], providers: [provideZonelessChangeDetection(), provideNoopAnimations()] });
            const hostFixture = TestBed.createComponent(GalleriaQueryApiHostComponent);
            hostFixture.componentInstance.showIndicators = true;
            hostFixture.detectChanges();
            await hostFixture.whenStable();

            expect(hostFixture.debugElement.query(By.css('[data-pc-section="indicator"]')).nativeElement.textContent).toContain('ind');
        });

        it('should keep rendering the #item, #thumbnail and #caption templates next to a pTemplate', () => {
            const mixedFixture = TestBed.createComponent(TestMixedTemplateGalleriaComponent);
            mixedFixture.detectChanges();

            expect(mixedFixture.debugElement.query(By.css('.mixed-header'))).toBeTruthy();
            expect(mixedFixture.debugElement.query(By.css('.mixed-item')).nativeElement.getAttribute('alt')).toBe('Image 1');
            expect(mixedFixture.debugElement.query(By.css('.mixed-caption')).nativeElement.textContent).toContain('Title 1');
            expect(mixedFixture.debugElement.queryAll(By.css('.mixed-thumbnail')).length).toBe(mockImages.length);
        });
    });

    describe('CSS Classes and Styling', () => {
        let fixture: ComponentFixture<TestBasicGalleriaComponent>;
        let component: TestBasicGalleriaComponent;
        let galleriaInstance: Galleria;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicGalleriaComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const galleriaEl = fixture.debugElement.query(By.css('p-galleria'));
            galleriaInstance = galleriaEl.componentInstance as Galleria;
        });

        it('should apply custom mask class', async () => {
            component.maskClass = 'custom-mask-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(galleriaInstance.maskClass()).toBe('custom-mask-class');
        });

        it('should apply custom container class and style', async () => {
            component.containerClass = 'custom-container-class';
            component.containerStyle = { width: '800px', height: '600px' };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(galleriaInstance.containerClass()).toBe('custom-container-class');
            expect(galleriaInstance.containerStyle()).toEqual({ width: '800px', height: '600px' });
        });

        it('should have proper galleria root structure', () => {
            const galleriaRoot = fixture.debugElement.query(By.css('p-galleria'));
            expect(galleriaRoot).toBeTruthy();
        });
    });

    describe('Position and Layout Options', () => {
        let fixture: ComponentFixture<TestBasicGalleriaComponent>;
        let component: TestBasicGalleriaComponent;
        let galleriaInstance: Galleria;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicGalleriaComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const galleriaEl = fixture.debugElement.query(By.css('p-galleria'));
            galleriaInstance = galleriaEl.componentInstance as Galleria;
        });

        it('should handle thumbnail position options', async () => {
            const positions: Array<'bottom' | 'top' | 'left' | 'right'> = ['bottom', 'top', 'left', 'right'];

            for (const position of positions) {
                component.thumbnailsPosition = position;
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
                expect(galleriaInstance.thumbnailsPosition()).toBe(position);
            }
        });

        it('should handle indicator position options', async () => {
            const positions: Array<'bottom' | 'top' | 'left' | 'right'> = ['bottom', 'top', 'left', 'right'];

            for (const position of positions) {
                component.indicatorsPosition = position;
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
                expect(galleriaInstance.indicatorsPosition()).toBe(position);
            }
        });

        it('should handle vertical thumbnail viewport height', async () => {
            component.verticalThumbnailViewPortHeight = '400px';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(galleriaInstance.verticalThumbnailViewPortHeight()).toBe('400px');
        });

        it('should handle show indicators on item', async () => {
            component.showIndicatorsOnItem = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(galleriaInstance.showIndicatorsOnItem()).toBe(true);
        });
    });

    describe('Accessibility', () => {
        let fixture: ComponentFixture<TestFullScreenGalleriaComponent>;
        let component: TestFullScreenGalleriaComponent;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestFullScreenGalleriaComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();
        });

        it('should have proper ARIA attributes for fullscreen mode', () => {
            const mask = fixture.debugElement.query(By.css('[role="dialog"]'));
            expect(mask.nativeElement.getAttribute('role')).toBe('dialog');
            expect(mask.nativeElement.getAttribute('aria-modal')).toBe('true');
        });

        it('should have proper ARIA attributes for windowed mode', () => {
            // Create a windowed galleria component
            const windowedFixture = TestBed.createComponent(TestBasicGalleriaComponent);
            windowedFixture.detectChanges();

            // In windowed mode, should use 'region' role if any ARIA attributes are present
            const galleriaRoot = windowedFixture.debugElement.query(By.css('p-galleria'));
            expect(galleriaRoot).toBeTruthy();
        });

        it('should handle focus management in animations', () => {
            const galleriaEl = fixture.debugElement.query(By.css('p-galleria'));
            const galleriaInstance = galleriaEl.componentInstance as Galleria;

            // Mock container element
            (galleriaInstance as any).container = () =>
                ({
                    nativeElement: document.createElement('div')
                }) as any;

            // Add a mock close button element
            const closeButton = document.createElement('button');
            closeButton.setAttribute('data-pc-section', 'closebutton');
            galleriaInstance.container()!.nativeElement.appendChild(closeButton);

            // const mockAnimationEvent = {
            //     toState: 'visible'
            // } as AnimationEvent;

            // expect(() => {
            //     galleriaInstance.onAnimationStart(mockAnimationEvent);
            // }).not.toThrow();
        });

        it('should provide proper alt attributes on images', () => {
            const images = fixture.debugElement.queryAll(By.css('img[alt]'));
            images.forEach((img) => {
                expect(img.nativeElement.getAttribute('alt')).toBeTruthy();
            });
        });
    });

    describe('Edge Cases', () => {
        let fixture: ComponentFixture<TestBasicGalleriaComponent>;
        let component: TestBasicGalleriaComponent;
        let galleriaInstance: Galleria;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicGalleriaComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const galleriaEl = fixture.debugElement.query(By.css('p-galleria'));
            galleriaInstance = galleriaEl.componentInstance as Galleria;
        });

        it('should handle empty images array', async () => {
            component.images = [];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(galleriaInstance.value()).toEqual([]);
        });

        it('should handle null images', async () => {
            component.images = null as any;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(galleriaInstance.value()).toBe(null as any);
        });

        it('should handle single image', async () => {
            component.images = [mockImages[0]];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(galleriaInstance.value()?.length).toBe(1);
        });

        it('should handle activeIndex beyond bounds', () => {
            galleriaInstance.activeIndex.set(999);
            expect(galleriaInstance.activeIndex()).toBe(999); // Component should accept any value
        });

        it('should handle negative activeIndex', () => {
            galleriaInstance.activeIndex.set(-1);
            expect(galleriaInstance.activeIndex()).toBe(-1);
        });

        it('should handle undefined id', () => {
            component.id = undefined as any;
            fixture.detectChanges();

            expect(galleriaInstance.id()).toBeUndefined();
        });

        it('should handle custom id', async () => {
            component.id = 'custom-galleria-id';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(galleriaInstance.id()).toBe('custom-galleria-id');
        });

        it('should handle animation events with missing elements', () => {
            galleriaInstance.mask.set(undefined);

            // const mockAnimationEvent = {
            //     toState: 'void'
            // } as AnimationEvent;

            // expect(() => {
            //     galleriaInstance.onAnimationStart(mockAnimationEvent);
            // }).not.toThrow();
        });

        it('should handle mask hide without event', () => {
            galleriaInstance.visible.set(true);
            const visibleChange = vi.fn();
            galleriaInstance.visible.subscribe(visibleChange);

            galleriaInstance.onMaskHide();

            expect(visibleChange).toHaveBeenCalledWith(false);
        });
    });

    describe('numVisibleLimit', () => {
        let fixture: ComponentFixture<TestBasicGalleriaComponent>;
        let component: TestBasicGalleriaComponent;
        let galleriaInstance: Galleria;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicGalleriaComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const galleriaEl = fixture.debugElement.query(By.css('p-galleria'));
            galleriaInstance = galleriaEl.componentInstance as Galleria;
        });

        it('should set numVisibleLimit when value changes to smaller array', async () => {
            const smallArray = mockImages.slice(0, 2);
            component.images = smallArray;
            component.numVisible = 5;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(galleriaInstance.numVisibleLimit()).toBe(2);
        });

        it('should reset numVisibleLimit when value is sufficient', async () => {
            component.images = mockImages; // 5 images
            component.numVisible = 3; // Want to show 3
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(galleriaInstance.numVisibleLimit()).toBe(0);
        });

        it('should keep numVisibleLimit when another input changes', async () => {
            component.images = mockImages.slice(0, 2);
            component.numVisible = 5;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            component.activeIndex = 1;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(galleriaInstance.numVisibleLimit()).toBe(2);
        });
    });

    describe('View updates', () => {
        let fixture: ComponentFixture<TestBasicGalleriaComponent>;
        let component: TestBasicGalleriaComponent;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicGalleriaComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();
        });

        it('should render the item matching activeIndex', async () => {
            component.activeIndex = 2;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(fixture.debugElement.query(By.css('.test-item-image')).nativeElement.getAttribute('alt')).toBe('Image 3');
        });

        it('should render the indicators when showIndicators is enabled', async () => {
            expect(fixture.debugElement.queryAll(By.css('[data-pc-section="indicator"]')).length).toBe(0);

            component.showIndicators = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(fixture.debugElement.queryAll(By.css('[data-pc-section="indicator"]')).length).toBe(mockImages.length);
        });

        it('should render the item navigators when showItemNavigators is enabled', async () => {
            component.showItemNavigators = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(fixture.debugElement.query(By.css('[data-pc-section="prevbutton"]'))).toBeTruthy();
            expect(fixture.debugElement.query(By.css('[data-pc-section="nextbutton"]'))).toBeTruthy();
        });

        it('should remove the thumbnails when showThumbnails is disabled', async () => {
            expect(fixture.debugElement.query(By.directive(GalleriaThumbnails))).toBeTruthy();

            component.showThumbnails = false;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(fixture.debugElement.query(By.directive(GalleriaThumbnails))).toBeNull();
        });

        it('should render the new items when value changes', async () => {
            component.images = mockImages.slice(0, 2);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(fixture.debugElement.queryAll(By.css('.test-thumbnail-image')).length).toBe(2);
        });

        it('should shift the thumbnails when activeIndex changes', async () => {
            const thumbnails = fixture.debugElement.query(By.directive(GalleriaThumbnails)).componentInstance as GalleriaThumbnails;
            await fixture.whenStable();
            expect(thumbnails.totalShiftedItems()).toBe(0);

            component.activeIndex = 4;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(thumbnails.totalShiftedItems()).toBe(-2);
            expect(thumbnails.itemsContainer()?.nativeElement.style.transform).toContain('translate3d(-66.6');
        });

        it('should keep the shift applied by a thumbnail click', async () => {
            component.images = [...mockImages, ...mockImages].map((image, index) => ({ ...image, alt: 'Image ' + (index + 1) }));
            component.numVisible = 4;
            component.activeIndex = 3;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            const thumbnails = fixture.debugElement.query(By.directive(GalleriaThumbnails)).componentInstance as GalleriaThumbnails;
            const galleria = fixture.debugElement.query(By.directive(Galleria)).componentInstance as Galleria;
            expect(thumbnails.totalShiftedItems()).toBe(-2);

            thumbnails.onItemClick(2);
            await fixture.whenStable();

            expect(galleria.activeIndex()).toBe(2);
            expect(thumbnails.totalShiftedItems()).toBe(0);
            expect(thumbnails.itemsContainer()?.nativeElement.style.transform).toContain('translate3d(0%');
        });

        it('should apply the thumbnails and indicators position classes', async () => {
            component.showIndicators = true;
            component.thumbnailsPosition = 'left';
            component.indicatorsPosition = 'top';
            component.showIndicatorsOnItem = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const root = fixture.debugElement.query(By.directive(GalleriaContent)).nativeElement as HTMLElement;
            expect(root.classList.contains('p-galleria-thumbnails-left')).toBe(true);
            expect(root.classList.contains('p-galleria-indicators-top')).toBe(true);
            expect(root.classList.contains('p-galleria-inset-indicators')).toBe(true);
            expect(fixture.debugElement.query(By.css('[data-pc-section="thumbnailprevicon"]')).nativeElement.getAttribute('data-p-icon')).toBe('chevron-up');
        });

        it('should hide the thumbnail navigators when showThumbnailNavigators is disabled', async () => {
            expect(fixture.debugElement.query(By.css('[data-pc-section="thumbnailprevbutton"]'))).toBeTruthy();

            component.showThumbnailNavigators = false;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(fixture.debugElement.query(By.css('[data-pc-section="thumbnailprevbutton"]'))).toBeNull();
        });

        it('should reflect autoPlay on the content aria-live attribute', async () => {
            const content = fixture.debugElement.query(By.css('[data-pc-section="content"]')).nativeElement as HTMLElement;
            expect(content.getAttribute('aria-live')).toBe('off');

            component.autoPlay = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(content.getAttribute('aria-live')).toBe('polite');

            component.autoPlay = false;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
        });

        it('should apply containerClass to the content', async () => {
            component.containerClass = 'custom-container-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const root = fixture.debugElement.query(By.directive(GalleriaContent)).nativeElement as HTMLElement;
            expect(root.classList.contains('custom-container-class')).toBe(true);
            expect(root.classList.contains('p-galleria')).toBe(true);
        });

        it('should disable the item navigators at the bounds unless circular', async () => {
            component.showItemNavigators = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            const prevButton = fixture.debugElement.query(By.css('[data-pc-section="prevbutton"]')).nativeElement as HTMLElement;
            expect(prevButton.classList.contains('p-disabled')).toBe(true);

            component.circular = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(prevButton.classList.contains('p-disabled')).toBe(false);
        });

        it('should apply the hover navigators class when showItemNavigatorsOnHover is enabled', async () => {
            component.showItemNavigatorsOnHover = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect((fixture.debugElement.query(By.directive(GalleriaContent)).nativeElement as HTMLElement).classList.contains('p-galleria-hover-navigators')).toBe(true);
        });

        it('should apply verticalThumbnailViewPortHeight when the thumbnails are vertical', async () => {
            component.thumbnailsPosition = 'left';
            component.verticalThumbnailViewPortHeight = '400px';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect((fixture.debugElement.query(By.css('[data-pc-section="thumbnailsviewport"]')).nativeElement as HTMLElement).style.height).toBe('400px');
        });

        it('should apply containerStyle to the content', async () => {
            component.containerStyle = { 'max-width': '640px' };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect((fixture.debugElement.query(By.directive(GalleriaContent)).nativeElement as HTMLElement).style.maxWidth).toBe('640px');
        });

        it('should reset d_numVisible when numVisible changes', async () => {
            const thumbnails = fixture.debugElement.query(By.directive(GalleriaThumbnails)).componentInstance as GalleriaThumbnails;
            expect(thumbnails.d_numVisible()).toBe(3);

            thumbnails.d_numVisible.set(1);
            expect(thumbnails.d_numVisible()).toBe(1);

            component.numVisible = 4;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(thumbnails.d_numVisible()).toBe(4);
        });
    });

    describe('Fullscreen visibility', () => {
        let fixture: ComponentFixture<Galleria>;
        let galleriaInstance: Galleria;

        beforeEach(() => {
            fixture = TestBed.createComponent(Galleria);
            galleriaInstance = fixture.componentInstance;
            fixture.componentRef.setInput('value', mockImages);
            fixture.componentRef.setInput('fullScreen', true);
            fixture.detectChanges();
        });

        it('should not render the mask until visible', () => {
            expect(galleriaInstance.renderMask()).toBe(false);
            expect(galleriaInstance.renderContent()).toBe(false);
            expect(fixture.nativeElement.querySelector('[data-pc-section="mask"]')).toBeNull();
        });

        it('should render the mask and the content when visible becomes true', () => {
            fixture.componentRef.setInput('maskClass', 'custom-mask-class');
            fixture.componentRef.setInput('visible', true);
            fixture.detectChanges();

            expect(fixture.nativeElement.querySelector('[data-pc-section="mask"]').classList.contains('custom-mask-class')).toBe(true);
            expect(fixture.nativeElement.querySelector('.p-galleria-fullscreen')).toBeTruthy();

            expect(galleriaInstance.maskVisible()).toBe(true);
            expect(galleriaInstance.renderMask()).toBe(true);
            expect(galleriaInstance.renderContent()).toBe(true);
            expect(fixture.nativeElement.querySelector('[data-pc-section="mask"]')).toBeTruthy();
        });

        it('should keep the mask and the content rendered while leaving', () => {
            fixture.componentRef.setInput('visible', true);
            fixture.detectChanges();

            galleriaInstance.onMaskHide();

            expect(galleriaInstance.maskVisible()).toBe(false);
            expect(galleriaInstance.renderMask()).toBe(true);
            expect(galleriaInstance.renderContent()).toBe(true);
        });

        it('should remove the content then the mask once the leave animations are done', () => {
            fixture.componentRef.setInput('visible', true);
            fixture.detectChanges();
            galleriaInstance.onMaskHide();

            galleriaInstance.onAfterLeave();
            galleriaInstance.onMaskAfterLeave();

            expect(galleriaInstance.renderContent()).toBe(false);
            expect(galleriaInstance.renderMask()).toBe(false);
        });

        it('should render the mask again when visible becomes true after a leave', () => {
            fixture.componentRef.setInput('visible', true);
            fixture.detectChanges();
            galleriaInstance.onMaskHide();
            galleriaInstance.onAfterLeave();
            galleriaInstance.onMaskAfterLeave();

            galleriaInstance.visible.set(true);

            expect(galleriaInstance.maskVisible()).toBe(true);
            expect(galleriaInstance.renderMask()).toBe(true);
            expect(galleriaInstance.renderContent()).toBe(true);
        });
    });

    describe('PassThrough (PT) Tests', () => {
        it('PT Case 1: should accept simple string values', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [CommonModule, GalleriaModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(Galleria);
            ptFixture.componentRef.setInput('pt', {
                root: 'custom-root-class',
                content: 'custom-content-class',
                itemsContainer: 'custom-items-container-class'
            });
            ptFixture.componentRef.setInput('value', mockImages);
            ptFixture.detectChanges();
            await ptFixture.whenStable();

            const rootElement = ptFixture.nativeElement.querySelector('[data-pc-section="root"]');
            expect(rootElement.classList.contains('custom-root-class')).toBe(true);

            const contentElement = ptFixture.nativeElement.querySelector('[data-pc-section="content"]');
            expect(contentElement.classList.contains('custom-content-class')).toBe(true);

            const itemsContainer = ptFixture.nativeElement.querySelector('[data-pc-section="itemscontainer"]');
            expect(itemsContainer.classList.contains('custom-items-container-class')).toBe(true);
        });

        it('PT Case 2: should accept objects with class, style, and attributes', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [CommonModule, GalleriaModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(Galleria);
            ptFixture.componentRef.setInput('pt', {
                root: {
                    class: 'custom-root',
                    style: { backgroundColor: 'lightblue' },
                    'data-testid': 'galleria-root'
                },
                content: {
                    class: 'custom-content',
                    style: { padding: '20px' }
                }
            });
            ptFixture.componentRef.setInput('value', mockImages);
            ptFixture.detectChanges();
            await ptFixture.whenStable();

            const rootElement = ptFixture.nativeElement.querySelector('[data-pc-section="root"]');
            expect(rootElement.classList.contains('custom-root')).toBe(true);
            expect(rootElement.style.backgroundColor).toBe('lightblue');
            expect(rootElement.getAttribute('data-testid')).toBe('galleria-root');

            const contentElement = ptFixture.nativeElement.querySelector('[data-pc-section="content"]');
            expect(contentElement.classList.contains('custom-content')).toBe(true);
            expect(contentElement.style.padding).toBe('20px');
        });

        it('PT Case 3: should accept mixed object and string values', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [CommonModule, GalleriaModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(Galleria);
            ptFixture.componentRef.setInput('pt', {
                root: 'string-root-class',
                content: {
                    class: 'object-content-class',
                    style: { border: '1px solid red' }
                },
                itemsContainer: 'string-items-container-class'
            });
            ptFixture.componentRef.setInput('value', mockImages);
            ptFixture.detectChanges();
            await ptFixture.whenStable();

            const rootElement = ptFixture.nativeElement.querySelector('[data-pc-section="root"]');
            expect(rootElement.classList.contains('string-root-class')).toBe(true);

            const contentElement = ptFixture.nativeElement.querySelector('[data-pc-section="content"]');
            expect(contentElement.classList.contains('object-content-class')).toBe(true);
            expect(contentElement.style.border).toBe('1px solid red');

            const itemsContainer = ptFixture.nativeElement.querySelector('[data-pc-section="itemscontainer"]');
            expect(itemsContainer.classList.contains('string-items-container-class')).toBe(true);
        });
        // TODO: will be refactored
        // it('PT Case 4: should use instance properties in PT functions', async () => {
        //     await TestBed.resetTestingModule();
        //     await TestBed.configureTestingModule({
        //         imports: [CommonModule, GalleriaModule]
        //     }).compileComponents();

        //     const ptFixture = TestBed.createComponent(Galleria);

        //     ptFixture.componentRef.setInput('value', mockImages);
        //     ptFixture.componentRef.setInput('fullScreen', true);
        //     ptFixture.componentRef.setInput('pt', {
        //         root: ({ instance }) => {
        //             return {
        //                 class: instance.parent.instance.fullScreen ? 'fullscreen-gallery' : 'inline-gallery'
        //             };
        //         }
        //     });
        //     ptFixture.detectChanges();
        //     await ptFixture.whenStable();

        //     const rootElement = ptFixture.nativeElement.querySelector('[data-pc-section="root"]');
        //     expect(rootElement?.classList.contains('fullscreen-gallery')).toBe(true);
        //     expect(rootElement?.classList.contains('inline-gallery')).toBe(false);
        // });

        it('PT Case 5: should bind events through PT', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [CommonModule, GalleriaModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(Galleria);
            let clicked = false;
            ptFixture.componentRef.setInput('pt', {
                closeButton: {
                    onClick: () => {
                        clicked = true;
                    }
                }
            });
            ptFixture.componentRef.setInput('value', mockImages);
            ptFixture.componentRef.setInput('fullScreen', true);
            ptFixture.componentRef.setInput('visible', true);
            ptFixture.detectChanges();
            await ptFixture.whenStable();

            const closeButton = ptFixture.nativeElement.querySelector('[data-pc-section="closebutton"]');
            closeButton.click();
            expect(clicked).toBe(true);
        });

        it('PT Case 6: should support inline PT binding', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [CommonModule, GalleriaModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(Galleria);
            ptFixture.componentRef.setInput('ptOptions', { mergeSections: true, mergeProps: true });
            ptFixture.componentRef.setInput('pt', {
                root: 'inline-root',
                content: 'inline-content'
            });
            ptFixture.componentRef.setInput('value', mockImages);
            ptFixture.detectChanges();
            await ptFixture.whenStable();

            const rootElement = ptFixture.nativeElement.querySelector('[data-pc-section="root"]');
            expect(rootElement.classList.contains('inline-root')).toBe(true);

            const contentElement = ptFixture.nativeElement.querySelector('[data-pc-section="content"]');
            expect(contentElement.classList.contains('inline-content')).toBe(true);
        });

        it('PT Case 9: should apply PT to navigation buttons', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [CommonModule, GalleriaModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(Galleria);
            ptFixture.componentRef.setInput('pt', {
                prevButton: {
                    class: 'custom-prev-button',
                    'data-testid': 'prev-btn'
                },
                nextButton: {
                    class: 'custom-next-button',
                    'data-testid': 'next-btn'
                },
                prevIcon: 'custom-prev-icon',
                nextIcon: 'custom-next-icon'
            });
            ptFixture.componentRef.setInput('value', mockImages);
            ptFixture.componentRef.setInput('showItemNavigators', true);
            ptFixture.detectChanges();
            await ptFixture.whenStable();

            const prevButton = ptFixture.nativeElement.querySelector('[data-pc-section="prevbutton"]');
            expect(prevButton.classList.contains('custom-prev-button')).toBe(true);
            expect(prevButton.getAttribute('data-testid')).toBe('prev-btn');

            const nextButton = ptFixture.nativeElement.querySelector('[data-pc-section="nextbutton"]');
            expect(nextButton.classList.contains('custom-next-button')).toBe(true);
            expect(nextButton.getAttribute('data-testid')).toBe('next-btn');

            const prevIcon = ptFixture.nativeElement.querySelector('[data-pc-section="previcon"]');
            expect(prevIcon.classList.contains('custom-prev-icon')).toBe(true);

            const nextIcon = ptFixture.nativeElement.querySelector('[data-pc-section="nexticon"]');
            expect(nextIcon.classList.contains('custom-next-icon')).toBe(true);
        });

        it('PT Case 10: should apply PT to thumbnail elements', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [CommonModule, GalleriaModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(Galleria);
            ptFixture.componentRef.setInput('pt', {
                thumbnails: 'custom-thumbnails',
                thumbnailContent: 'custom-thumbnail-content',
                thumbnailsViewport: 'custom-thumbnails-viewport',
                thumbnailItems: 'custom-thumbnail-items',
                thumbnailItem: {
                    class: 'custom-thumbnail-item',
                    'data-item': 'true'
                },
                thumbnail: 'custom-thumbnail'
            });
            ptFixture.componentRef.setInput('value', mockImages);
            ptFixture.componentRef.setInput('showThumbnails', true);
            ptFixture.detectChanges();
            await ptFixture.whenStable();

            const thumbnails = ptFixture.nativeElement.querySelector('[data-pc-section="thumbnails"]');
            expect(thumbnails.classList.contains('custom-thumbnails')).toBe(true);

            const thumbnailContent = ptFixture.nativeElement.querySelector('[data-pc-section="thumbnailcontent"]');
            expect(thumbnailContent.classList.contains('custom-thumbnail-content')).toBe(true);

            const thumbnailsViewport = ptFixture.nativeElement.querySelector('[data-pc-section="thumbnailsviewport"]');
            expect(thumbnailsViewport.classList.contains('custom-thumbnails-viewport')).toBe(true);

            const thumbnailItems = ptFixture.nativeElement.querySelector('[data-pc-section="thumbnailitems"]');
            expect(thumbnailItems.classList.contains('custom-thumbnail-items')).toBe(true);

            const thumbnailItem = ptFixture.nativeElement.querySelector('[data-pc-section="thumbnailitem"]');
            expect(thumbnailItem.classList.contains('custom-thumbnail-item')).toBe(true);
            expect(thumbnailItem.getAttribute('data-item')).toBe('true');
        });

        it('PT Case 11: should apply PT to indicator elements', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [CommonModule, GalleriaModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(Galleria);
            ptFixture.componentRef.setInput('pt', {
                indicatorList: 'custom-indicator-list',
                indicator: {
                    class: 'custom-indicator',
                    'data-indicator': 'true'
                },
                indicatorButton: 'custom-indicator-button'
            });
            ptFixture.componentRef.setInput('value', mockImages);
            ptFixture.componentRef.setInput('showIndicators', true);
            ptFixture.detectChanges();
            await ptFixture.whenStable();

            const indicatorList = ptFixture.nativeElement.querySelector('[data-pc-section="indicatorlist"]');
            expect(indicatorList.classList.contains('custom-indicator-list')).toBe(true);

            const indicator = ptFixture.nativeElement.querySelector('[data-pc-section="indicator"]');
            expect(indicator.classList.contains('custom-indicator')).toBe(true);
            expect(indicator.getAttribute('data-indicator')).toBe('true');

            const indicatorButton = ptFixture.nativeElement.querySelector('[data-pc-section="indicatorbutton"]');
            expect(indicatorButton.classList.contains('custom-indicator-button')).toBe(true);
        });

        it('PT Case 12: should apply PT to fullscreen mask and close button', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [CommonModule, GalleriaModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(Galleria);
            ptFixture.componentRef.setInput('pt', {
                mask: {
                    class: 'custom-mask',
                    style: { backgroundColor: 'rgba(0,0,0,0.8)' }
                },
                closeButton: 'custom-close-button',
                closeIcon: 'custom-close-icon'
            });
            ptFixture.componentRef.setInput('value', mockImages);
            ptFixture.componentRef.setInput('fullScreen', true);
            ptFixture.componentRef.setInput('visible', true);
            ptFixture.detectChanges();
            await ptFixture.whenStable();

            const mask = ptFixture.nativeElement.querySelector('[data-pc-section="mask"]');
            expect(mask.classList.contains('custom-mask')).toBe(true);
            expect(mask.style.backgroundColor).toBe('rgba(0, 0, 0, 0.8)');

            const closeButton = ptFixture.nativeElement.querySelector('[data-pc-section="closebutton"]');
            expect(closeButton.classList.contains('custom-close-button')).toBe(true);

            const closeIcon = ptFixture.nativeElement.querySelector('[data-pc-section="closeicon"]');
            expect(closeIcon.classList.contains('custom-close-icon')).toBe(true);
        });
    });
});

// ---------------------------------------------------------------------------
// Signal query API
// ---------------------------------------------------------------------------

@Component({
    standalone: true,
    imports: [GalleriaModule, SharedModule],
    template: `
        <p-galleria [value]="items" [showIndicators]="showIndicators">
            <ng-template #indicator>ind</ng-template>
            <ng-template #closeicon>cl</ng-template>
            <ng-template #previousthumbnailicon>pt</ng-template>
            <ng-template #nextthumbnailicon>nt</ng-template>
            <ng-template #itempreviousicon>ip</ng-template>
            <ng-template #itemnexticon>in</ng-template>
            <ng-template pTemplate="item">i</ng-template>
        </p-galleria>
    `
})
class GalleriaQueryApiHostComponent {
    items = [{ itemImageSrc: 'a.png' }];
    showIndicators = false;
}

describe('Galleria Signal Query API', () => {
    it('should resolve its signal-based view/content queries', async () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [GalleriaQueryApiHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
        const fixture = TestBed.createComponent(GalleriaQueryApiHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const instance = fixture.debugElement.query(By.directive(Galleria)).componentInstance;

        expect(instance.indicatorTemplate()).toBeDefined();
        expect(instance._closeIconTemplate()).toBeDefined();
        expect(instance._previousThumbnailIconTemplate()).toBeDefined();
        expect(instance._nextThumbnailIconTemplate()).toBeDefined();
        expect(instance._itemPreviousIconTemplate()).toBeDefined();
        expect(instance._itemNextIconTemplate()).toBeDefined();
        expect(instance.templates().some((t: any) => t.getType() === 'item')).toBe(true);

        const thumbnails = fixture.debugElement.query(By.directive(GalleriaThumbnails)).componentInstance;
        expect(thumbnails.itemsContainer()).toBeDefined();
    });
});

// GalleriaContent, GalleriaItem and GalleriaThumbnails are the internal building blocks that
// p-galleria renders as child directives. They each `inject(Galleria)` unconditionally, so a
// minimal Galleria stub is supplied wherever they are instantiated directly.
describe('GalleriaContent', () => {
    beforeEach(async () => {
        await TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [CommonModule, GalleriaModule, SharedModule, PrimeTemplate],
            providers: [provideZonelessChangeDetection(), { provide: Galleria, useValue: { id: () => undefined } as unknown as Galleria }]
        }).compileComponents();
    });

    it('should emit maskHide when the fullscreen close button is clicked', () => {
        // maskHide has no surrounding logic (the template just does `(click)="maskHide.emit()"`),
        // so it is exercised through a real click rather than calling emit() directly.
        const galleriaFixture = TestBed.createComponent(Galleria);
        galleriaFixture.componentRef.setInput('value', mockImages);
        galleriaFixture.componentRef.setInput('fullScreen', true);
        galleriaFixture.componentRef.setInput('visible', true);
        galleriaFixture.detectChanges();

        const contentDebugEl = galleriaFixture.debugElement.query(By.directive(GalleriaContent));
        expect(contentDebugEl).toBeTruthy();
        const contentInstance = contentDebugEl.componentInstance as GalleriaContent;
        vi.spyOn(contentInstance.maskHide, 'emit');

        const closeButton = galleriaFixture.nativeElement.querySelector('[data-pc-section="closebutton"]');
        expect(closeButton).toBeTruthy();
        closeButton.click();

        expect(contentInstance.maskHide.emit).toHaveBeenCalled();
    });

    it('should emit activeItemChange when onActiveIndexChange is called with a new index', () => {
        const fixture = TestBed.createComponent(GalleriaContent);
        const instance = fixture.componentInstance;
        fixture.componentRef.setInput('activeIndex', 0);

        vi.spyOn(instance.activeItemChange, 'emit');
        instance.onActiveIndexChange(3);

        expect(instance.activeItemChange.emit).toHaveBeenCalledWith(3);
        expect(instance.activeIndex()).toBe(3);
    });

    it('should not emit activeItemChange when onActiveIndexChange is called with the same index', () => {
        const fixture = TestBed.createComponent(GalleriaContent);
        const instance = fixture.componentInstance;
        fixture.componentRef.setInput('activeIndex', 2);

        vi.spyOn(instance.activeItemChange, 'emit');
        instance.onActiveIndexChange(2);

        expect(instance.activeItemChange.emit).not.toHaveBeenCalled();
    });
});

describe('GalleriaItem', () => {
    beforeEach(async () => {
        await TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [CommonModule, GalleriaModule, SharedModule, PrimeTemplate],
            providers: [provideZonelessChangeDetection(), { provide: Galleria, useValue: { id: () => undefined } as unknown as Galleria }]
        }).compileComponents();
    });

    it('should emit onActiveIndexChange when navigating to the next item', () => {
        const fixture = TestBed.createComponent(GalleriaItem);
        const instance = fixture.componentInstance;
        fixture.componentRef.setInput('value', mockImages);
        fixture.componentRef.setInput('activeIndex', 0);
        fixture.componentRef.setInput('circular', false);

        vi.spyOn(instance.onActiveIndexChange, 'emit');
        instance.next();

        expect(instance.onActiveIndexChange.emit).toHaveBeenCalledWith(1);
    });

    it('should emit startSlideShow when autoPlay changes to true and stopSlideShow when it changes back to false', () => {
        const galleriaFixture = TestBed.createComponent(Galleria);
        galleriaFixture.componentRef.setInput('value', mockImages);
        galleriaFixture.detectChanges();
        const instance = galleriaFixture.debugElement.query(By.directive(GalleriaItem)).componentInstance as GalleriaItem;
        vi.spyOn(instance.startSlideShow, 'emit');
        vi.spyOn(instance.stopSlideShow, 'emit');

        galleriaFixture.componentRef.setInput('autoPlay', true);
        galleriaFixture.detectChanges();

        expect(instance.startSlideShow.emit).toHaveBeenCalledWith(undefined);
        expect(instance.stopSlideShow.emit).not.toHaveBeenCalled();

        galleriaFixture.componentRef.setInput('autoPlay', false);
        galleriaFixture.detectChanges();

        expect(instance.stopSlideShow.emit).toHaveBeenCalledWith(undefined);
    });

    it('should clear the slideshow interval when the content is destroyed', () => {
        const galleriaFixture = TestBed.createComponent(Galleria);
        galleriaFixture.componentRef.setInput('value', mockImages);
        galleriaFixture.componentRef.setInput('autoPlay', true);
        galleriaFixture.detectChanges();
        const content = galleriaFixture.debugElement.query(By.directive(GalleriaContent)).componentInstance as GalleriaContent;
        const interval = content.interval();
        expect(interval).toBeTruthy();
        const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval');

        galleriaFixture.destroy();

        expect(clearIntervalSpy).toHaveBeenCalledWith(interval);
        clearIntervalSpy.mockRestore();
    });

    it('should stop the slideshow on the first run when autoPlay is disabled', () => {
        const galleriaFixture = TestBed.createComponent(Galleria);
        galleriaFixture.componentRef.setInput('value', mockImages);
        galleriaFixture.detectChanges();
        const content = galleriaFixture.debugElement.query(By.directive(GalleriaContent)).componentInstance as GalleriaContent;

        expect(content.slideShowActive()).toBe(false);
    });

    it('should emit stopSlideShow via stopTheSlideShow when the slideshow is active', () => {
        const fixture = TestBed.createComponent(GalleriaItem);
        const instance = fixture.componentInstance;
        fixture.componentRef.setInput('slideShowActive', true);

        vi.spyOn(instance.stopSlideShow, 'emit');
        instance.stopTheSlideShow();

        expect(instance.stopSlideShow.emit).toHaveBeenCalledWith(undefined);
    });
});

describe('GalleriaThumbnails', () => {
    beforeEach(async () => {
        await TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [CommonModule, GalleriaModule, SharedModule, PrimeTemplate],
            providers: [provideZonelessChangeDetection(), { provide: Galleria, useValue: { id: () => undefined } as unknown as Galleria }]
        }).compileComponents();
    });

    it('should emit onActiveIndexChange when a thumbnail item is clicked', () => {
        const fixture = TestBed.createComponent(GalleriaThumbnails);
        const instance = fixture.componentInstance;
        fixture.componentRef.setInput('value', mockImages);
        fixture.componentRef.setInput('activeIndex', 0);

        vi.spyOn(instance.onActiveIndexChange, 'emit');
        instance.onItemClick(2);

        expect(instance.onActiveIndexChange.emit).toHaveBeenCalledWith(2);
        expect(instance.activeIndex()).toBe(2);
    });

    it('should emit stopSlideShow via stopTheSlideShow when the slideshow is active', () => {
        const fixture = TestBed.createComponent(GalleriaThumbnails);
        const instance = fixture.componentInstance;
        fixture.componentRef.setInput('slideShowActive', true);

        vi.spyOn(instance.stopSlideShow, 'emit');
        instance.stopTheSlideShow();

        expect(instance.stopSlideShow.emit).toHaveBeenCalledWith(undefined);
    });
});
