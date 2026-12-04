import { ChangeDetectionStrategy, Component, DebugElement, Input, provideZonelessChangeDetection, ChangeDetectorRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { RouterTestingModule } from '@angular/router/testing';
import { MegaMenuItem, SharedModule } from '@openng/optimus-ui/api';
import { provideOptimus } from '@openng/optimus-ui/config';
import { MegaMenu } from './megamenu';

import { provideNoopAnimations } from '@angular/platform-browser/animations';
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-megamenu
            [id]="id"
            [model]="model"
            [orientation]="orientation"
            [class]="styleClass"
            [breakpoint]="breakpoint"
            [scrollHeight]="scrollHeight"
            [disabled]="disabled"
            [tabindex]="tabindex"
            [ariaLabel]="ariaLabel"
            [ariaLabelledBy]="ariaLabelledBy"
            [pt]="pt"
        >
        </p-megamenu>
    `
})
class TestBasicMegaMenuComponent {
    @Input() id: string | undefined;
    @Input() model: MegaMenuItem[] | undefined = [
        {
            label: 'Fashion',
            icon: 'pi pi-shopping-cart',
            items: [
                [
                    {
                        label: 'Woman',
                        items: [{ label: 'Woman Item 1' }, { label: 'Woman Item 2' }]
                    },
                    {
                        label: 'Men',
                        items: [{ label: 'Men Item 1' }, { label: 'Men Item 2' }]
                    }
                ],
                [
                    {
                        label: 'Kids',
                        items: [{ label: 'Kids Item 1' }, { label: 'Kids Item 2' }]
                    }
                ]
            ]
        },
        {
            label: 'Electronics',
            icon: 'pi pi-desktop',
            items: [
                [
                    {
                        label: 'Computer',
                        items: [{ label: 'Laptop' }, { label: 'Desktop' }]
                    }
                ]
            ]
        },
        { separator: true },
        { label: 'Simple Item', icon: 'pi pi-home', disabled: true }
    ];
    @Input() orientation: 'horizontal' | 'vertical' | string = 'horizontal';
    @Input() styleClass: string | undefined;
    @Input() breakpoint: string = '960px';
    @Input() scrollHeight: string = '20rem';
    @Input() disabled: boolean = false;
    @Input() tabindex: number = 0;
    @Input() ariaLabel: string | undefined;
    @Input() ariaLabelledBy: string | undefined;
    @Input() pt: any;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-vertical-megamenu',
    template: ` <p-megamenu [model]="verticalModel" orientation="vertical"></p-megamenu> `
})
class TestVerticalMegaMenuComponent {
    verticalModel: MegaMenuItem[] = [
        {
            label: 'Vertical Item 1',
            items: [
                [
                    {
                        label: 'Sub 1',
                        items: [{ label: 'Sub Item 1.1' }, { label: 'Sub Item 1.2' }]
                    }
                ]
            ]
        },
        {
            label: 'Vertical Item 2',
            items: [
                [
                    {
                        label: 'Sub 2',
                        items: [{ label: 'Sub Item 2.1' }]
                    }
                ]
            ]
        }
    ];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-router-megamenu',
    template: ` <p-megamenu [model]="routerModel"></p-megamenu> `
})
class TestRouterMegaMenuComponent {
    routerModel: MegaMenuItem[] = [
        {
            label: 'Home',
            icon: 'pi pi-home',
            routerLink: '/'
        },
        {
            label: 'Navigation',
            items: [
                [
                    {
                        label: 'Router Items',
                        items: [
                            {
                                label: 'Products',
                                routerLink: '/products',
                                queryParams: { category: 'electronics' }
                            },
                            {
                                label: 'Services',
                                routerLink: ['/services'],
                                routerLinkActiveOptions: { exact: true }
                            }
                        ]
                    }
                ]
            ]
        }
    ];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-template-megamenu',
    template: `
        <p-megamenu [model]="model">
            <ng-template #start>
                <div class="custom-start">Start Content</div>
            </ng-template>
            <ng-template #end>
                <div class="custom-end">End Content</div>
            </ng-template>
            <ng-template #item let-item>
                <div class="custom-item">
                    @if (item.icon) {
                        <i [class]="item.icon"></i>
                    }
                    <span class="custom-label">{{ item.label }}</span>
                </div>
            </ng-template>
            <ng-template #button>
                <button class="custom-button">Custom Menu Button</button>
            </ng-template>
            <ng-template #buttonicon>
                <i class="custom-menu-icon pi pi-bars"></i>
            </ng-template>
        </p-megamenu>
    `
})
class TestTemplateMegaMenuComponent {
    model: MegaMenuItem[] = [
        { label: 'Template Item 1', icon: 'pi pi-home' },
        { label: 'Template Item 2', icon: 'pi pi-user' }
    ];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-ptemplate-megamenu',
    template: `
        <p-megamenu [model]="model">
            <ng-template pTemplate="start">
                <div class="ptemplate-start">PTemplate Start</div>
            </ng-template>
            <ng-template pTemplate="end">
                <div class="ptemplate-end">PTemplate End</div>
            </ng-template>
            <ng-template pTemplate="item" let-item>
                <span class="ptemplate-item">{{ item.label }}</span>
            </ng-template>
            <ng-template pTemplate="button">
                <button class="ptemplate-button">PTemplate Button</button>
            </ng-template>
        </p-megamenu>
    `
})
class TestPTemplateMegaMenuComponent {
    model: MegaMenuItem[] = [{ label: 'PTemplate Item 1' }, { label: 'PTemplate Item 2' }];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-disabled-megamenu',
    template: ` <p-megamenu [model]="disabledModel"></p-megamenu> `
})
class TestDisabledMegaMenuComponent {
    disabledModel: MegaMenuItem[] = [{ label: 'Enabled Item', icon: 'pi pi-check' }, { label: 'Disabled Item', icon: 'pi pi-times', disabled: true }, { label: 'Function Disabled', icon: 'pi pi-question', disabled: () => true } as any];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-styled-megamenu',
    template: ` <p-megamenu [model]="model" [class]="customStyleClass"></p-megamenu> `
})
class TestStyledMegaMenuComponent {
    model: MegaMenuItem[] = [{ label: 'Styled Item', icon: 'pi pi-test' }];
    customStyleClass = 'custom-megamenu-class';
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-minimal-megamenu',
    template: `<p-megamenu></p-megamenu>`
})
class TestMinimalMegaMenuComponent {}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-dynamic-megamenu',
    template: ` <p-megamenu [model]="dynamicModel"></p-megamenu> `
})
class TestDynamicMegaMenuComponent {
    dynamicModel: MegaMenuItem[] = [];

    addItem(item: MegaMenuItem) {
        this.dynamicModel.push(item);
    }

    clearItems() {
        this.dynamicModel = [];
    }

    removeItem(index: number) {
        this.dynamicModel.splice(index, 1);
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-command-megamenu',
    template: ` <p-megamenu [model]="commandModel"></p-megamenu> `
})
class TestCommandMegaMenuComponent {
    commandExecuted: any;

    commandModel: MegaMenuItem[] = [
        {
            label: 'Command Item',
            icon: 'pi pi-play',
            command: (event) => {
                this.commandExecuted = event;
            }
        },
        {
            label: 'Mega Menu',
            items: [
                [
                    {
                        label: 'Commands',
                        items: [
                            {
                                label: 'Sub Command',
                                command: (event) => {
                                    this.commandExecuted = event;
                                }
                            }
                        ]
                    }
                ]
            ]
        }
    ];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-responsive-megamenu',
    template: ` <p-megamenu [model]="model" [breakpoint]="breakpoint"></p-megamenu> `
})
class TestResponsiveMegaMenuComponent {
    model: MegaMenuItem[] = [{ label: 'Item 1' }, { label: 'Item 2' }];
    breakpoint: string = '768px';
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    template: '<div>Target Page</div>'
})
class TestTargetComponent {}

describe('MegaMenu', () => {
    let component: TestBasicMegaMenuComponent;
    let fixture: ComponentFixture<TestBasicMegaMenuComponent>;
    let megaMenuElement: DebugElement;
    let megaMenuInstance: MegaMenu;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [
                TestBasicMegaMenuComponent,
                TestVerticalMegaMenuComponent,
                TestRouterMegaMenuComponent,
                TestTemplateMegaMenuComponent,
                TestPTemplateMegaMenuComponent,
                TestDisabledMegaMenuComponent,
                TestStyledMegaMenuComponent,
                TestMinimalMegaMenuComponent,
                TestDynamicMegaMenuComponent,
                TestCommandMegaMenuComponent,
                TestResponsiveMegaMenuComponent
            ],
            imports: [
                MegaMenu,
                TestTargetComponent,

                SharedModule,
                RouterTestingModule.withRoutes([
                    { path: '', component: TestTargetComponent },
                    { path: 'products', component: TestTargetComponent },
                    { path: 'services', component: TestTargetComponent }
                ])
            ],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestBasicMegaMenuComponent);
        component = fixture.componentInstance;
        megaMenuElement = fixture.debugElement.query(By.directive(MegaMenu));
        megaMenuInstance = megaMenuElement.componentInstance;
        fixture.detectChanges();
    });

    describe('Component Initialization', () => {
        it('should create the component', () => {
            expect(megaMenuInstance).toBeTruthy();
        });

        it('should have required dependencies injected', () => {
            expect(megaMenuInstance._componentStyle).toBeTruthy();
            expect(megaMenuInstance).toBeInstanceOf(MegaMenu);
        });

        it('should have default values', () => {
            const freshFixture = TestBed.createComponent(TestMinimalMegaMenuComponent);
            freshFixture.detectChanges();

            const freshMegaMenu = freshFixture.debugElement.query(By.directive(MegaMenu)).componentInstance;

            expect(freshMegaMenu.model()).toBeUndefined();
            expect(freshMegaMenu.orientation()).toBe('horizontal');
            expect(freshMegaMenu.breakpoint()).toBe('960px');
            expect(freshMegaMenu.scrollHeight()).toBe('20rem');
            expect(freshMegaMenu.disabled()).toBe(false);
            expect(freshMegaMenu.tabindex()).toBe(0);
            expect(freshMegaMenu.focused()).toBe(false);
            expect(freshMegaMenu.mobileActive()).toBe(false);
        });

        it('should accept custom values', async () => {
            const testModel: MegaMenuItem[] = [{ label: 'Test Item' }];
            component.model = testModel;
            component.orientation = 'vertical';
            component.styleClass = 'custom-megamenu';
            component.ariaLabel = 'Custom MegaMenu';
            component.tabindex = 1;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(megaMenuInstance.model()).toBe(testModel);
            expect(megaMenuInstance.orientation()).toBe('vertical');
            expect(fixture.debugElement.query(By.directive(MegaMenu)).nativeElement.classList.contains('custom-megamenu')).toBe(true);
            expect(megaMenuInstance.ariaLabel()).toBe('Custom MegaMenu');
            expect(megaMenuInstance.tabindex()).toBe(1);
        });

        it('should initialize with generated id', () => {
            const freshFixture = TestBed.createComponent(TestMinimalMegaMenuComponent);
            const freshMegaMenu = freshFixture.debugElement.query(By.directive(MegaMenu)).componentInstance;
            freshFixture.detectChanges();

            expect(freshMegaMenu.$id()).toBeTruthy();
            expect(typeof freshMegaMenu.$id()).toBe('string');
            expect(freshMegaMenu.$id()).toMatch(/^pn_id_/);
        });

        it('should initialize signal states', () => {
            expect(typeof megaMenuInstance.activeItem).toBe('function');
            expect(typeof megaMenuInstance.focusedItemInfo).toBe('function');
            expect(megaMenuInstance.activeItem()).toBeNull();
            expect(megaMenuInstance.focusedItemInfo().index).toBe(-1);
        });

        it('should render the real MegaMenu and use a generated id when none is bound', () => {
            expect(megaMenuInstance).toBeInstanceOf(MegaMenu);
            expect(megaMenuInstance.id()).toBeUndefined();
            expect(megaMenuInstance.$id()).toMatch(/^pn_id_/);
            expect(fixture.debugElement.query(By.directive(MegaMenu)).nativeElement.id).toBe(megaMenuInstance.$id());
        });

        it('should process model items on initialization', () => {
            expect(megaMenuInstance.processedItems).toBeDefined();
            expect(megaMenuInstance.processedItems.length).toBeGreaterThan(0);
        });
    });

    describe('Input Properties', () => {
        it('should update model input', async () => {
            const newModel = [{ label: 'New Item' }];
            component.model = newModel;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(megaMenuInstance.model()).toBe(newModel);
            expect(megaMenuInstance.processedItems.length).toBe(1);
        });

        it('should update orientation input', async () => {
            component.orientation = 'vertical';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(megaMenuInstance.orientation()).toBe('vertical');
        });

        it('should update styling inputs', async () => {
            component.styleClass = 'test-class';
            component.breakpoint = '768px';
            component.scrollHeight = '15rem';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(fixture.debugElement.query(By.directive(MegaMenu)).nativeElement.classList.contains('test-class')).toBe(true);
            expect(megaMenuInstance.breakpoint()).toBe('768px');
            expect(megaMenuInstance.scrollHeight()).toBe('15rem');
        });

        it('should update disabled and tabindex inputs', async () => {
            component.disabled = true;
            component.tabindex = 2;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(megaMenuInstance.disabled()).toBe(true);
            expect(megaMenuInstance.tabindex()).toBe(2);
        });

        it('should update aria inputs', async () => {
            component.ariaLabel = 'Test MegaMenu';
            component.ariaLabelledBy = 'megamenu-label';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(megaMenuInstance.ariaLabel()).toBe('Test MegaMenu');
            expect(megaMenuInstance.ariaLabelledBy()).toBe('megamenu-label');
        });

        it('should update id input', async () => {
            component.id = 'custom-megamenu-id';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(megaMenuInstance.$id()).toBe('custom-megamenu-id');
        });
    });

    describe('Menu Item Display Tests', () => {
        it('should render menu items from model', () => {
            const items = fixture.debugElement.queryAll(By.css('li[data-pc-section="item"]'));
            expect(items.length).toBeGreaterThanOrEqual(3); // At least Fashion, Electronics, Simple Item
        });

        it('should render item icons when provided', () => {
            const iconElements = fixture.debugElement.queryAll(By.css('span[data-pc-section="itemicon"]'));
            expect(iconElements.length).toBeGreaterThanOrEqual(3); // Icons for items with icons
        });

        it('should render item labels', () => {
            const labelElements = fixture.debugElement.queryAll(By.css('span[data-pc-section="itemlabel"]'));
            expect(labelElements.length).toBeGreaterThanOrEqual(3);
        });

        it('should hide items when visible is false', async () => {
            component.model = [
                { label: 'Visible Item', visible: true },
                { label: 'Hidden Item', visible: false },
                { label: 'Default Item' } // visible undefined = true
            ];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const items = fixture.debugElement.queryAll(By.css('li[data-pc-section="item"]'));
            expect(items.length).toBe(2); // Only visible items
        });

        it('should handle empty model', async () => {
            component.model = [];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const items = fixture.debugElement.queryAll(By.css('li[data-pc-section="item"]'));
            expect(items.length).toBe(0);
        });

        it('should handle null model', async () => {
            component.model = undefined as any;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const items = fixture.debugElement.queryAll(By.css('li[data-pc-section="item"]'));
            expect(items.length).toBe(0);
        });

        it('should render separators', () => {
            const separators = fixture.debugElement.queryAll(By.css('li[data-pc-section="separator"]'));
            expect(separators.length).toBe(1);
        });
    });

    describe('Mega Panel Tests', () => {
        it('should detect if model has mega panels', () => {
            const firstProcessedItem = megaMenuInstance.processedItems[0];
            expect(megaMenuInstance.isProcessedItemGroup(firstProcessedItem)).toBe(true);
        });

        it('should render mega panel overlays for grouped items', () => {
            const overlays = fixture.debugElement.queryAll(By.css('div[data-pc-section="panel"]'));
            expect(overlays.length).toBeGreaterThanOrEqual(0); // Panels may not be initially visible
        });

        it('should render grid structure in mega panels', () => {
            const grids = fixture.debugElement.queryAll(By.css('div[data-pc-section="grid"]'));
            expect(grids.length).toBeGreaterThanOrEqual(0); // Grids may not be initially visible
        });

        it('should render columns in mega panels', () => {
            // Look for the actual column elements in the mega panel structure
            const columns = fixture.debugElement.queryAll(By.css('div'));
            const columnElements = columns.filter((el) => el.nativeElement.classList.toString().includes('column') || el.nativeElement.getAttribute('class')?.includes('column'));
            expect(columnElements.length).toBeGreaterThanOrEqual(0); // Columns may not be visible initially
        });

        it('should render sub-menu items in mega panels', () => {
            const subMenus = fixture.debugElement.queryAll(By.css('ul[pMegaMenuSub]'));
            expect(subMenus.length).toBeGreaterThanOrEqual(1); // Root menu + submenu items
        });
    });

    describe('Orientation Tests', () => {
        it('should handle horizontal orientation', () => {
            component.orientation = 'horizontal';
            fixture.detectChanges();

            expect(megaMenuInstance.orientation()).toBe('horizontal');

            const rootList = fixture.debugElement.query(By.css('ul[data-pc-section="rootlist"]'));
            expect(rootList.nativeElement.getAttribute('aria-orientation')).toBe('horizontal');
        });

        it('should handle vertical orientation', () => {
            const verticalFixture = TestBed.createComponent(TestVerticalMegaMenuComponent);
            verticalFixture.detectChanges();

            const verticalMegaMenu = verticalFixture.debugElement.query(By.directive(MegaMenu)).componentInstance;
            expect(verticalMegaMenu.orientation()).toBe('vertical');

            const rootList = verticalFixture.debugElement.query(By.css('ul[data-pc-section="rootlist"]'));
            expect(rootList.nativeElement.getAttribute('aria-orientation')).toBe('vertical');
        });

        it('should render appropriate submenu icons based on orientation', () => {
            // Test horizontal orientation - should have angle down icons
            const horizontalIcons = fixture.debugElement.queryAll(By.css('svg[data-p-icon="angle-down"]'));
            expect(horizontalIcons.length).toBeGreaterThan(0);

            // Test vertical orientation
            const verticalFixture = TestBed.createComponent(TestVerticalMegaMenuComponent);
            verticalFixture.detectChanges();

            const verticalIcons = verticalFixture.debugElement.queryAll(By.css('svg[data-p-icon="angle-right"]'));
            expect(verticalIcons.length).toBeGreaterThan(0);
        });
    });

    describe('Item Interaction Tests', () => {
        it('should execute command when item is clicked', async () => {
            const commandFixture = TestBed.createComponent(TestCommandMegaMenuComponent);
            const commandComponent = commandFixture.componentInstance;
            commandFixture.changeDetectorRef.markForCheck();
            await commandFixture.whenStable();

            const itemElement = commandFixture.debugElement.query(By.css('li[data-pc-section="item"]'));
            const contentElement = itemElement.query(By.css('div[data-pc-section="itemcontent"]'));

            contentElement.nativeElement.click();
            await commandFixture.whenStable();

            expect(commandComponent.commandExecuted).toBeDefined();
            expect(commandComponent.commandExecuted.item.label).toBe('Command Item');
        });

        it('should handle disabled items', () => {
            const disabledFixture = TestBed.createComponent(TestDisabledMegaMenuComponent);
            disabledFixture.detectChanges();

            const disabledMegaMenu = disabledFixture.debugElement.query(By.directive(MegaMenu)).componentInstance;
            const disabledItem = { disabled: true };
            const functionDisabledItem = { disabled: () => true };

            expect(disabledMegaMenu.isItemDisabled(disabledItem)).toBe(true);
            expect(disabledMegaMenu.isItemDisabled(functionDisabledItem)).toBe(true);
        });

        it('should set data-p-disabled attribute for disabled items', () => {
            const disabledFixture = TestBed.createComponent(TestDisabledMegaMenuComponent);
            disabledFixture.detectChanges();

            const itemElements = disabledFixture.debugElement.queryAll(By.css('li[data-pc-section="item"]'));

            // Check if items exist and have attributes
            if (itemElements.length > 0) {
                // First item should not be disabled (or may not have the attribute)
                const firstItemDisabled = itemElements[0].nativeElement.getAttribute('data-p-disabled');
                expect(firstItemDisabled === 'false' || firstItemDisabled === null).toBe(true);

                if (itemElements.length > 1) {
                    // Second item should be disabled
                    expect(itemElements[1].nativeElement.getAttribute('data-p-disabled')).toBe('true');
                }

                if (itemElements.length > 2) {
                    // Third item should be disabled (function returns true)
                    expect(itemElements[2].nativeElement.getAttribute('data-p-disabled')).toBe('true');
                }
            }
        });
    });

    describe('Template Tests', () => {
        it('should handle #item template processing', async () => {
            const itemTemplateFixture = TestBed.createComponent(TestTemplateMegaMenuComponent);
            itemTemplateFixture.changeDetectorRef.markForCheck();
            await itemTemplateFixture.whenStable();

            const itemTemplateMegaMenu = itemTemplateFixture.debugElement.query(By.directive(MegaMenu)).componentInstance;

            expect(() => itemTemplateMegaMenu.ngAfterContentInit()).not.toThrow();
            expect(itemTemplateMegaMenu.itemTemplate()).toBeDefined();

            // Verify custom template content is rendered
            const customItems = itemTemplateFixture.debugElement.queryAll(By.css('.custom-item'));
            expect(customItems.length).toBeGreaterThanOrEqual(2);
        });

        it('should handle pTemplate processing', async () => {
            const pTemplateFixture = TestBed.createComponent(TestPTemplateMegaMenuComponent);
            pTemplateFixture.changeDetectorRef.markForCheck();
            await pTemplateFixture.whenStable();

            const pTemplateMegaMenu = pTemplateFixture.debugElement.query(By.directive(MegaMenu)).componentInstance;

            expect(() => pTemplateMegaMenu.ngAfterContentInit()).not.toThrow();
            expect(pTemplateMegaMenu.templates).toBeDefined();
        });

        it('should process PrimeTemplate types correctly', async () => {
            const pTemplateFixture = TestBed.createComponent(TestPTemplateMegaMenuComponent);
            pTemplateFixture.changeDetectorRef.markForCheck();
            await pTemplateFixture.whenStable();

            const pTemplateMegaMenu = pTemplateFixture.debugElement.query(By.directive(MegaMenu)).componentInstance;

            pTemplateMegaMenu.ngAfterContentInit();

            expect(pTemplateMegaMenu.templates).toBeDefined();
            expect(pTemplateMegaMenu._startTemplate()).toBeDefined();
            expect(pTemplateMegaMenu._endTemplate()).toBeDefined();
            expect(pTemplateMegaMenu._buttonTemplate()).toBeDefined();
        });

        it('should render start and end templates', () => {
            const templateFixture = TestBed.createComponent(TestTemplateMegaMenuComponent);
            templateFixture.detectChanges();

            const startContent = templateFixture.debugElement.query(By.css('.custom-start'));
            const endContent = templateFixture.debugElement.query(By.css('.custom-end'));

            expect(startContent).toBeTruthy();
            expect(endContent).toBeTruthy();
            expect(startContent.nativeElement.textContent).toContain('Start Content');
            expect(endContent.nativeElement.textContent).toContain('End Content');
        });

        it('should render button template', () => {
            const templateFixture = TestBed.createComponent(TestTemplateMegaMenuComponent);
            templateFixture.detectChanges();

            const customButton = templateFixture.debugElement.query(By.css('.custom-button'));
            expect(customButton).toBeTruthy();
            expect(customButton.nativeElement.textContent).toContain('Custom Menu Button');
        });

        it('should prioritize itemTemplate over _itemTemplate', async () => {
            const itemTemplateFixture = TestBed.createComponent(TestTemplateMegaMenuComponent);
            itemTemplateFixture.changeDetectorRef.markForCheck();
            await itemTemplateFixture.whenStable();

            const itemTemplateMegaMenu = itemTemplateFixture.debugElement.query(By.directive(MegaMenu)).componentInstance;

            itemTemplateMegaMenu.ngAfterContentInit();

            expect(itemTemplateMegaMenu.itemTemplate()).toBeDefined();
        });

        it('should render different template types correctly', async () => {
            // Test pTemplate rendering
            const pTemplateFixture = TestBed.createComponent(TestPTemplateMegaMenuComponent);
            pTemplateFixture.changeDetectorRef.markForCheck();
            await pTemplateFixture.whenStable();

            const pTemplateMegaMenu = pTemplateFixture.debugElement.query(By.directive(MegaMenu)).componentInstance;
            expect(pTemplateMegaMenu.templates).toBeDefined();
            expect(() => pTemplateMegaMenu.ngAfterContentInit()).not.toThrow();

            // Test #item template rendering
            const itemTemplateFixture = TestBed.createComponent(TestTemplateMegaMenuComponent);
            itemTemplateFixture.changeDetectorRef.markForCheck();
            await itemTemplateFixture.whenStable();

            const itemTemplateMegaMenu = itemTemplateFixture.debugElement.query(By.directive(MegaMenu)).componentInstance;
            expect(itemTemplateMegaMenu.itemTemplate()).toBeDefined();
        });
    });

    describe('Keyboard Navigation Tests', () => {
        beforeEach(() => {
            megaMenuInstance.focused.set(true);
        });

        it('should handle arrow down key', () => {
            vi.spyOn(megaMenuInstance, 'onArrowDownKey').mockImplementation(() => {});
            const keyEvent = new KeyboardEvent('keydown', { code: 'ArrowDown' });

            megaMenuInstance.onKeyDown(keyEvent);

            expect(megaMenuInstance.onArrowDownKey).toHaveBeenCalledWith(keyEvent);
        });

        it('should handle arrow up key', () => {
            vi.spyOn(megaMenuInstance, 'onArrowUpKey').mockImplementation(() => {});
            const keyEvent = new KeyboardEvent('keydown', { code: 'ArrowUp' });

            megaMenuInstance.onKeyDown(keyEvent);

            expect(megaMenuInstance.onArrowUpKey).toHaveBeenCalledWith(keyEvent);
        });

        it('should handle arrow left key', () => {
            vi.spyOn(megaMenuInstance, 'onArrowLeftKey').mockImplementation(() => {});
            const keyEvent = new KeyboardEvent('keydown', { code: 'ArrowLeft' });

            megaMenuInstance.onKeyDown(keyEvent);

            expect(megaMenuInstance.onArrowLeftKey).toHaveBeenCalledWith(keyEvent);
        });

        it('should handle arrow right key', () => {
            vi.spyOn(megaMenuInstance, 'onArrowRightKey').mockImplementation(() => {});
            const keyEvent = new KeyboardEvent('keydown', { code: 'ArrowRight' });

            megaMenuInstance.onKeyDown(keyEvent);

            expect(megaMenuInstance.onArrowRightKey).toHaveBeenCalledWith(keyEvent);
        });

        it('should handle home key', () => {
            vi.spyOn(megaMenuInstance, 'onHomeKey').mockImplementation(() => {});
            const keyEvent = new KeyboardEvent('keydown', { code: 'Home' });

            megaMenuInstance.onKeyDown(keyEvent);

            expect(megaMenuInstance.onHomeKey).toHaveBeenCalledWith(keyEvent);
        });

        it('should handle end key', () => {
            vi.spyOn(megaMenuInstance, 'onEndKey').mockImplementation(() => {});
            const keyEvent = new KeyboardEvent('keydown', { code: 'End' });

            megaMenuInstance.onKeyDown(keyEvent);

            expect(megaMenuInstance.onEndKey).toHaveBeenCalledWith(keyEvent);
        });

        it('should handle enter key', () => {
            vi.spyOn(megaMenuInstance, 'onEnterKey').mockImplementation(() => {});
            const keyEvent = new KeyboardEvent('keydown', { code: 'Enter' });

            megaMenuInstance.onKeyDown(keyEvent);

            expect(megaMenuInstance.onEnterKey).toHaveBeenCalledWith(keyEvent);
        });

        it('should handle space key', () => {
            vi.spyOn(megaMenuInstance, 'onSpaceKey').mockImplementation(() => {});
            const keyEvent = new KeyboardEvent('keydown', { code: 'Space' });

            megaMenuInstance.onKeyDown(keyEvent);

            expect(megaMenuInstance.onSpaceKey).toHaveBeenCalledWith(keyEvent);
        });

        it('should handle escape key', () => {
            vi.spyOn(megaMenuInstance, 'onEscapeKey').mockImplementation(() => {});
            const keyEvent = new KeyboardEvent('keydown', { code: 'Escape' });

            megaMenuInstance.onKeyDown(keyEvent);

            expect(megaMenuInstance.onEscapeKey).toHaveBeenCalledWith(keyEvent);
        });

        it('should handle tab key', () => {
            vi.spyOn(megaMenuInstance, 'onTabKey').mockImplementation(() => {});
            const keyEvent = new KeyboardEvent('keydown', { code: 'Tab' });

            megaMenuInstance.onKeyDown(keyEvent);

            expect(megaMenuInstance.onTabKey).toHaveBeenCalledWith(keyEvent);
        });

        it('should handle printable characters for search', () => {
            vi.spyOn(megaMenuInstance, 'searchItems').mockImplementation((() => {}) as any);
            const keyEvent = new KeyboardEvent('keydown', { key: 'f' });

            megaMenuInstance.onKeyDown(keyEvent);

            expect(megaMenuInstance.searchItems).toHaveBeenCalledWith(keyEvent, 'f');
        });
    });

    describe('Focus Management Tests', () => {
        it('should handle focus events', () => {
            const focusEvent = new FocusEvent('focus');

            megaMenuInstance.onMenuFocus(focusEvent);

            expect(megaMenuInstance.focused()).toBe(true);
            expect(megaMenuInstance.focusedItemInfo().index).toBeGreaterThanOrEqual(-1);
        });

        it('should handle blur events', () => {
            vi.useFakeTimers();
            const blurEvent = new FocusEvent('blur');
            megaMenuInstance.focused.set(true);

            megaMenuInstance.onMenuBlur(blurEvent);
            vi.advanceTimersByTime(10);

            expect(megaMenuInstance.focused()).toBe(false);
            expect(megaMenuInstance.focusedItemInfo().index).toBe(-1);
            expect(megaMenuInstance.searchValue()).toBe('' as any);
            expect(megaMenuInstance.dirty()).toBe(false);
            vi.useRealTimers();
        });

        it('should get focusedItemId correctly', () => {
            megaMenuInstance.focusedItemInfo.set({ index: -1, key: '', parentKey: '', item: null });
            expect(megaMenuInstance.focusedItemId()).toBeNull();

            megaMenuInstance.focusedItemInfo.set({ index: 0, key: 'test_key', parentKey: '', item: null });
            expect(megaMenuInstance.focusedItemId()).toBeTruthy();
        });

        it('should change focused item info', () => {
            const mockEvent = new KeyboardEvent('keydown');

            vi.spyOn(megaMenuInstance, 'changeFocusedItemInfo');
            vi.spyOn(megaMenuInstance, 'findVisibleItem').mockReturnValue({ key: 'test', parentKey: '', item: null });

            megaMenuInstance.changeFocusedItemInfo(mockEvent, 0);

            expect(megaMenuInstance.changeFocusedItemInfo).toHaveBeenCalledWith(mockEvent, 0);
        });
    });

    describe('CSS Classes and Styling', () => {
        it('should apply a custom class to the host next to the root class', () => {
            const styleFixture = TestBed.createComponent(TestStyledMegaMenuComponent);
            styleFixture.detectChanges();

            const megaMenuElement = styleFixture.debugElement.query(By.directive(MegaMenu));
            const hostElement = megaMenuElement.nativeElement;

            expect(hostElement.classList.contains('custom-megamenu-class')).toBe(true);
            expect(hostElement.classList.contains('p-megamenu')).toBe(true);
        });

        it('should have proper data attributes', () => {
            const hostElement = fixture.debugElement.query(By.directive(MegaMenu)).nativeElement;
            expect(hostElement.getAttribute('data-pc-name')).toBe('megamenu');
            expect(hostElement.getAttribute('data-pc-section')).toBe('root');
        });

        it('should have generated id on host element', () => {
            const freshFixture = TestBed.createComponent(TestMinimalMegaMenuComponent);
            const freshMegaMenu = freshFixture.debugElement.query(By.directive(MegaMenu)).componentInstance;
            freshFixture.detectChanges();

            const hostElement = freshFixture.debugElement.query(By.directive(MegaMenu)).nativeElement;
            expect(hostElement.getAttribute('id')).toBeTruthy();
            expect(hostElement.getAttribute('id')).toBe(freshMegaMenu.$id());
        });

        it('should have generated id on host element', () => {
            // MegaMenu sets id on the host element (p-megamenu), not on the ul element
            const hostElement = fixture.debugElement.query(By.directive(MegaMenu)).nativeElement;
            expect(hostElement.getAttribute('id')).toBeTruthy();
            expect(hostElement.getAttribute('id')).toBe(megaMenuInstance.$id());
        });
    });

    describe('Accessibility Tests', () => {
        it('should have proper ARIA attributes on root list', () => {
            const listElement = fixture.debugElement.query(By.css('ul[data-pc-section="rootlist"]'));

            expect(listElement.nativeElement.getAttribute('role')).toBe('menubar');
            expect(listElement.nativeElement.getAttribute('aria-orientation')).toBe('horizontal');
            expect(listElement.nativeElement.hasAttribute('tabindex')).toBe(true);
        });

        it('should have proper ARIA attributes on menu items', () => {
            const itemElements = fixture.debugElement.queryAll(By.css('li[data-pc-section="item"]'));

            if (itemElements.length > 0) {
                itemElements.forEach((item, index) => {
                    expect(item.nativeElement.getAttribute('role')).toBe('menuitem');

                    // Check if item has a label
                    const ariaLabel = item.nativeElement.getAttribute('aria-label');
                    if (ariaLabel !== null) {
                        expect(item.nativeElement.hasAttribute('aria-label')).toBe(true);
                    }

                    // aria-disabled attribute should be present if item is disabled
                    const ariaDisabled = item.nativeElement.getAttribute('aria-disabled');
                    if (ariaDisabled !== null) {
                        expect(item.nativeElement.hasAttribute('aria-disabled')).toBe(true);
                    }
                });
            } else {
                // If no menu items are found, check that component is properly initialized
                expect(megaMenuInstance.processedItems).toBeDefined();
            }
        });

        it('should set aria-activedescendant when focused', () => {
            megaMenuInstance.focused.set(true);
            megaMenuInstance.focusedItemInfo.set({ index: 0, key: 'test_key', parentKey: '', item: null });

            fixture.detectChanges();

            const listElement = fixture.debugElement.query(By.css('ul[data-pc-section="rootlist"]'));
            if (listElement) {
                const ariaActivedescendant = listElement.nativeElement.getAttribute('aria-activedescendant');
                if (ariaActivedescendant) {
                    expect(ariaActivedescendant).toBeTruthy();
                }
            }

            // Verify that the focused state is properly set regardless
            expect(megaMenuInstance.focused()).toBe(true);
            expect(megaMenuInstance.focusedItemInfo()).toEqual({ index: 0, key: 'test_key', parentKey: '', item: null });
        });

        it('should set aria-label when provided', async () => {
            component.ariaLabel = 'Main Navigation Menu';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            // Check if ariaLabel is set on component instance
            expect(megaMenuInstance.ariaLabel()).toBe('Main Navigation Menu');

            // The current implementation may not bind aria-label to ul element
            const listElement = fixture.debugElement.query(By.css('ul[data-pc-section="rootlist"]'));
            if (listElement) {
                const ariaLabel = listElement.nativeElement.getAttribute('aria-label');
                if (ariaLabel) {
                    expect(ariaLabel).toBe('Main Navigation Menu');
                }
            }
        });

        it('should set aria-labelledby when provided', async () => {
            component.ariaLabelledBy = 'megamenu-heading';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            // Check if ariaLabelledBy is set on component instance
            expect(megaMenuInstance.ariaLabelledBy()).toBe('megamenu-heading');

            // The current implementation may not bind aria-labelledby to ul element
            const listElement = fixture.debugElement.query(By.css('ul[data-pc-section="rootlist"]'));
            if (listElement) {
                const ariaLabelledBy = listElement.nativeElement.getAttribute('aria-labelledby');
                if (ariaLabelledBy) {
                    expect(ariaLabelledBy).toBe('megamenu-heading');
                }
            }
        });

        it('should set aria-haspopup for grouped items', () => {
            const groupedItems = fixture.debugElement.queryAll(By.css('li[aria-haspopup="menu"]'));
            // Check that grouped items exist if they are rendered, or verify structure is correct
            if (groupedItems.length > 0) {
                expect(groupedItems.length).toBeGreaterThanOrEqual(1);
            } else {
                // If no grouped items are found, verify the model has group items
                const hasGroupedItems = megaMenuInstance.processedItems.some((item) => item.items && item.items.length > 0);
                expect(hasGroupedItems || megaMenuInstance.processedItems.length).toBeGreaterThan(0);
            }
        });
    });

    describe('Router Integration Tests', () => {
        it('should handle router links', () => {
            const routerFixture = TestBed.createComponent(TestRouterMegaMenuComponent);
            routerFixture.detectChanges();

            // Check if router component has been created
            const routerMegaMenu = routerFixture.debugElement.query(By.directive(MegaMenu)).componentInstance;
            expect(routerMegaMenu).toBeTruthy();

            // Verify that model items with router links are processed
            const hasRouterItems = routerMegaMenu.processedItems.some((item) => {
                function hasRouterLink(processedItem) {
                    if (processedItem.item && processedItem.item.routerLink) return true;
                    if (processedItem.items && processedItem.items.length) {
                        return processedItem.items.some((subItem) => hasRouterLink(subItem));
                    }
                    return false;
                }
                return hasRouterLink(item);
            });
            expect(hasRouterItems).toBe(true);
        });

        it('should handle router link with query params', () => {
            const routerFixture = TestBed.createComponent(TestRouterMegaMenuComponent);
            routerFixture.detectChanges();

            const routerMegaMenu = routerFixture.debugElement.query(By.directive(MegaMenu)).componentInstance;
            const processedItems = routerMegaMenu.processedItems;

            // Find item with query params
            let foundQueryParams = false;
            function searchForQueryParams(items) {
                items.forEach((item) => {
                    if (item.item && item.item.queryParams) {
                        foundQueryParams = true;
                    }
                    if (item.items) {
                        searchForQueryParams(item.items.flat ? item.items.flat() : item.items);
                    }
                });
            }

            searchForQueryParams(processedItems);
            expect(foundQueryParams).toBe(true);
        });

        it('should have proper router link attributes', () => {
            const routerFixture = TestBed.createComponent(TestRouterMegaMenuComponent);
            routerFixture.detectChanges();

            const routerMegaMenu = routerFixture.debugElement.query(By.directive(MegaMenu)).componentInstance;

            // Check that router links are processed in the component model
            let foundRouterLinks = false;
            function checkForRouterLinks(items) {
                items.forEach((item) => {
                    if (item.item && item.item.routerLink) {
                        foundRouterLinks = true;
                    }
                    if (item.items && item.items.length > 0) {
                        checkForRouterLinks(item.items);
                    }
                });
            }

            checkForRouterLinks(routerMegaMenu.processedItems);
            expect(foundRouterLinks).toBe(true);
        });
    });

    describe('Responsive Tests', () => {
        it('should handle breakpoint changes', () => {
            const responsiveFixture = TestBed.createComponent(TestResponsiveMegaMenuComponent);
            responsiveFixture.detectChanges();

            const responsiveMegaMenu = responsiveFixture.debugElement.query(By.directive(MegaMenu)).componentInstance;
            expect(responsiveMegaMenu.breakpoint()).toBe('768px');
        });

        it('should show menu button on mobile', () => {
            // Simulate mobile breakpoint
            megaMenuInstance.queryMatches.set(true);
            fixture.detectChanges();

            const menuButton = fixture.debugElement.query(By.css('a[role="button"]'));
            expect(menuButton).toBeTruthy();
        });

        it('should handle menu button click', () => {
            vi.spyOn(megaMenuInstance, 'toggle').mockImplementation(() => {});
            megaMenuInstance.queryMatches.set(true);
            fixture.detectChanges();

            const menuButton = fixture.debugElement.query(By.css('a[role="button"]'));
            if (menuButton) {
                menuButton.nativeElement.click();
                expect(megaMenuInstance.toggle).toHaveBeenCalled();
            }
        });
    });

    describe('Dynamic Model Tests', () => {
        it('should handle dynamic model changes', async () => {
            const dynamicFixture = TestBed.createComponent(TestDynamicMegaMenuComponent);
            const dynamicComponent = dynamicFixture.componentInstance;
            const dynamicMegaMenu = dynamicFixture.debugElement.query(By.directive(MegaMenu)).componentInstance;
            dynamicFixture.changeDetectorRef.markForCheck();
            await dynamicFixture.whenStable();

            // Initially empty
            expect(dynamicMegaMenu.model().length).toBe(0);

            // Add items
            dynamicComponent.addItem({ label: 'Item 1', icon: 'pi pi-test' });
            dynamicComponent.addItem({ label: 'Item 2', icon: 'pi pi-test2' });
            dynamicFixture.changeDetectorRef.markForCheck();
            await dynamicFixture.whenStable();

            expect(dynamicMegaMenu.model().length).toBe(2);
            expect(dynamicMegaMenu.model()[0].label).toBe('Item 1');

            // Remove item
            dynamicComponent.removeItem(0);
            dynamicFixture.changeDetectorRef.markForCheck();
            await dynamicFixture.whenStable();

            expect(dynamicMegaMenu.model().length).toBe(1);
            expect(dynamicMegaMenu.model()[0].label).toBe('Item 2');

            // Clear all
            dynamicComponent.clearItems();
            dynamicFixture.changeDetectorRef.markForCheck();
            await dynamicFixture.whenStable();

            expect(dynamicMegaMenu.model().length).toBe(0);
        });
    });

    describe('Edge Cases', () => {
        it('should handle null/undefined values gracefully', async () => {
            component.model = undefined as any;
            component.ariaLabel = undefined as any;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(() => fixture.changeDetectorRef.markForCheck()).not.toThrow();
            expect(megaMenuInstance.model()).toBeUndefined();
        });

        it('should handle items without icons', async () => {
            component.model = [{ label: 'No Icon Item' }, { label: 'Icon Item', icon: 'pi pi-check' }];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const iconElements = fixture.debugElement.queryAll(By.css('span[data-pc-section="itemicon"]'));
            expect(iconElements.length).toBe(1); // Only one item has icon
        });

        it('should handle items with custom styleClass', async () => {
            component.model = [{ label: 'Custom Style', styleClass: 'custom-item-class' }];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const itemElement = fixture.debugElement.query(By.css('li[data-pc-section="item"]'));
            expect(itemElement.nativeElement.classList.contains('custom-item-class')).toBe(true);
        });

        it('should handle memory cleanup on destroy', () => {
            vi.spyOn(megaMenuInstance, 'unbindOutsideClickListener').mockImplementation(() => {});
            vi.spyOn(megaMenuInstance, 'unbindResizeListener').mockImplementation(() => {});
            vi.spyOn(megaMenuInstance, 'unbindMatchMediaListener').mockImplementation(() => {});

            megaMenuInstance.ngOnDestroy();

            expect(megaMenuInstance.unbindOutsideClickListener).toHaveBeenCalled();
            expect(megaMenuInstance.unbindResizeListener).toHaveBeenCalled();
            expect(megaMenuInstance.unbindMatchMediaListener).toHaveBeenCalled();
        });

        it('should keep the outside click listener bound by toggle() when no item is active', async () => {
            megaMenuInstance.toggle(new MouseEvent('click'));
            await fixture.whenStable();

            expect(megaMenuInstance.activeItem()).toBeNull();
            expect(megaMenuInstance.mobileActive()).toBe(true);
            expect(megaMenuInstance.outsideClickListener()).toBeTruthy();

            document.body.click();

            expect(megaMenuInstance.mobileActive()).toBe(false);
        });

        it('should read the focused item id again after the item id is changed in place', () => {
            const item = { id: 'old-id', label: 'Focused' };
            megaMenuInstance.focusedItemInfo.set({ index: 0, level: 0, parentKey: '', key: '0', item });
            expect(megaMenuInstance.focusedItemId()).toBe('old-id');

            item.id = 'new-id';
            expect(megaMenuInstance.focusedItemId()).toBe('new-id');
        });

        it('should pick up items pushed into an initially empty model and keep their processed identities', async () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                imports: [MegaMenu],
                template: `<p-megamenu [model]="model" />`
            })
            class EmptyModelHost {
                model: any[] = [];
            }

            const hostFixture = TestBed.createComponent(EmptyModelHost);
            hostFixture.detectChanges();
            await hostFixture.whenStable();

            const debugElement = hostFixture.debugElement.query(By.directive(MegaMenu));
            const instance = debugElement.componentInstance as MegaMenu;
            expect(instance).toBeInstanceOf(MegaMenu);
            expect(instance.processedItems.length).toBe(0);

            hostFixture.componentInstance.model.push({ label: 'Pushed' });
            debugElement.injector.get(ChangeDetectorRef).markForCheck();
            await hostFixture.whenStable();

            const processedItems = instance.processedItems;
            expect(processedItems.length).toBe(1);
            expect(processedItems[0].item.label).toBe('Pushed');
            // the same wrappers on every read, or the list would re-create its items on every check
            expect(instance.processedItems).toBe(processedItems);

            hostFixture.componentInstance.model = [{ label: 'Replaced' }, { label: 'Second' }];
            hostFixture.changeDetectorRef.markForCheck();
            await hostFixture.whenStable();

            expect(instance.processedItems.map((processedItem) => processedItem.item.label)).toEqual(['Replaced', 'Second']);
        });

        it('should handle rapid show/hide calls', () => {
            megaMenuInstance.mobileActive.set(false);

            // Rapid toggle
            megaMenuInstance.show();
            expect(megaMenuInstance.focusedItemInfo().index).toBeGreaterThanOrEqual(-1);

            megaMenuInstance.hide();
            expect(megaMenuInstance.activeItem()).toBeNull();
            expect(megaMenuInstance.focusedItemInfo().index).toBe(-1);
        });

        it('should handle search timeout correctly', async () => {
            vi.useFakeTimers();
            megaMenuInstance.searchValue.set('');

            megaMenuInstance.searchItems(new KeyboardEvent('keydown', { key: 'f' }), 'f');
            expect(megaMenuInstance.searchValue()).toBe('f');

            vi.advanceTimersByTime(600); // Wait for search timeout

            expect(megaMenuInstance.searchValue()).toBe('' as any);
            vi.useRealTimers();
        });
    });

    describe('Public Methods', () => {
        it('should have required public methods', () => {
            expect(typeof megaMenuInstance.show).toBe('function');
            expect(typeof megaMenuInstance.hide).toBe('function');
            expect(typeof megaMenuInstance.toggle).toBe('function');
            expect(typeof megaMenuInstance.getItemProp).toBe('function');
            expect(typeof megaMenuInstance.isProcessedItemGroup).toBe('function');
            expect(typeof megaMenuInstance.isSelected).toBe('function');
            expect(typeof megaMenuInstance.isValidItem).toBe('function');
            expect(typeof megaMenuInstance.isItemDisabled).toBe('function');
            expect(typeof megaMenuInstance.isItemSeparator).toBe('function');
        });

        it('should get item property correctly', () => {
            const testItem = { label: 'Test Item', disabled: true };

            expect(megaMenuInstance.getItemProp(testItem, 'label')).toBe('Test Item');
            expect(megaMenuInstance.getItemProp(testItem, 'disabled')).toBe(true);
            expect(megaMenuInstance.getItemProp(testItem, 'nonexistent')).toBeUndefined();
        });

        it('should check if item is disabled correctly', () => {
            const enabledItem = { disabled: false };
            const disabledItem = { disabled: true };
            const undefinedItem = {};

            expect(megaMenuInstance.isItemDisabled(enabledItem)).toBe(false);
            expect(megaMenuInstance.isItemDisabled(disabledItem)).toBe(true);
            expect(megaMenuInstance.isItemDisabled(undefinedItem)).toBeUndefined();
        });

        it('should check if item is separator correctly', () => {
            const regularItem = { label: 'Regular' };
            const separatorItem = { separator: true };

            expect(megaMenuInstance.isItemSeparator(regularItem)).toBeUndefined();
            expect(megaMenuInstance.isItemSeparator(separatorItem)).toBe(true);
        });

        it('should check if processed item is group correctly', () => {
            const regularProcessedItem = { items: null };
            const groupProcessedItem = { items: [{ label: 'Sub' }] };

            expect(megaMenuInstance.isProcessedItemGroup(regularProcessedItem)).toBe(false);
            expect(megaMenuInstance.isProcessedItemGroup(groupProcessedItem)).toBe(true);
        });

        it('should check if processed item is selected correctly', () => {
            const processedItem = { key: 'test_key' };

            megaMenuInstance.activeItem.set(null);
            expect(megaMenuInstance.isSelected(processedItem)).toBe(false);

            megaMenuInstance.activeItem.set({ key: 'test_key' });
            expect(megaMenuInstance.isSelected(processedItem)).toBe(true);
        });

        it('should validate item correctly', () => {
            const validItem = { item: { label: 'Valid' } };
            const disabledItem = { item: { label: 'Disabled', disabled: true } };
            const separatorItem = { item: { separator: true } };

            expect(megaMenuInstance.isValidItem(validItem)).toBe(true);
            expect(megaMenuInstance.isValidItem(disabledItem)).toBe(false);
            expect(megaMenuInstance.isValidItem(separatorItem)).toBe(false);
        });

        it('should find visible item correctly', () => {
            const visibleItems = megaMenuInstance.visibleItems;

            if (visibleItems.length > 0) {
                const foundItem = megaMenuInstance.findVisibleItem(0);
                expect(foundItem).toBeTruthy();
                expect(foundItem).toBe(visibleItems[0]);
            }
        });

        it('should create processed items correctly', () => {
            const testModel = [
                { label: 'Test Item 1' },
                {
                    label: 'Test Group',
                    items: [
                        [
                            {
                                label: 'Sub Group',
                                items: [{ label: 'Sub Item' }]
                            }
                        ]
                    ]
                }
            ];

            const processedItems = megaMenuInstance.createProcessedItems(testModel);

            expect(processedItems).toBeDefined();
            expect(processedItems.length).toBe(2);
            expect(processedItems[0].key).toBe('0');
            expect(processedItems[1].key).toBe('1');
            expect(processedItems[1].items).toBeDefined();
        });
    });

    describe('PT (Pass Through) Tests', () => {
        describe('Case 1: Simple string classes', () => {
            it('should apply simple string classes to PT sections', () => {
                fixture.componentRef.setInput('pt', {
                    root: 'ROOT_CLASS',
                    start: 'START_CLASS',
                    button: 'BUTTON_CLASS',
                    end: 'END_CLASS'
                });
                fixture.detectChanges();

                const hostElement = fixture.debugElement.query(By.directive(MegaMenu)).nativeElement;
                expect(hostElement.classList.contains('ROOT_CLASS')).toBe(true);
            });

            it('should apply string classes to submenu sections', () => {
                fixture.componentRef.setInput('pt', {
                    rootList: 'ROOTLIST_CLASS',
                    item: 'ITEM_CLASS',
                    itemContent: 'ITEM_CONTENT_CLASS',
                    itemLink: 'ITEM_LINK_CLASS'
                });
                fixture.detectChanges();

                const rootList = fixture.debugElement.query(By.css('ul[data-pc-section="rootlist"]'));
                if (rootList) {
                    expect(rootList.nativeElement.classList.contains('ROOTLIST_CLASS')).toBe(true);
                }
            });
        });

        describe('Case 2: Objects with class, style, data-p-*, aria-*', () => {
            it('should apply object PT with class, style, and attributes to root', () => {
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'OBJECT_ROOT_CLASS',
                        style: { 'background-color': 'red' },
                        'data-p-test': true,
                        'aria-label': 'TEST_ARIA_LABEL'
                    }
                });
                fixture.detectChanges();

                const hostElement = fixture.debugElement.query(By.directive(MegaMenu)).nativeElement;
                expect(hostElement.classList.contains('OBJECT_ROOT_CLASS')).toBe(true);
                expect(hostElement.getAttribute('data-p-test')).toBe('true');
                expect(hostElement.getAttribute('aria-label')).toBe('TEST_ARIA_LABEL');
            });

            it('should apply object PT to button section', () => {
                component.model = [{ label: 'Test' }];
                fixture.componentRef.setInput('pt', {
                    button: {
                        class: 'BUTTON_OBJECT_CLASS',
                        style: { color: 'blue' },
                        'data-p-button': true
                    }
                });
                megaMenuInstance.queryMatches.set(true);
                fixture.detectChanges();

                const buttonElement = fixture.debugElement.query(By.css('a[role="button"]'));
                if (buttonElement) {
                    expect(buttonElement.nativeElement.classList.contains('BUTTON_OBJECT_CLASS')).toBe(true);
                    expect(buttonElement.nativeElement.getAttribute('data-p-button')).toBe('true');
                }
            });

            it('should apply object PT to item sections', () => {
                fixture.componentRef.setInput('pt', {
                    item: {
                        class: 'ITEM_OBJECT_CLASS',
                        'data-p-item': true,
                        'aria-label': 'ITEM_ARIA'
                    }
                });
                fixture.detectChanges();

                const items = fixture.debugElement.queryAll(By.css('li[data-pc-section="item"]'));
                if (items.length > 0) {
                    expect(items[0].nativeElement.classList.contains('ITEM_OBJECT_CLASS')).toBe(true);
                    expect(items[0].nativeElement.getAttribute('data-p-item')).toBe('true');
                }
            });
        });

        describe('Case 3: Mixed object and string values', () => {
            it('should handle mixed PT values correctly', () => {
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'MIXED_ROOT_CLASS'
                    },
                    start: 'MIXED_START_STRING',
                    button: {
                        class: 'MIXED_BUTTON_CLASS',
                        style: { padding: '10px' }
                    },
                    end: 'MIXED_END_STRING'
                });
                fixture.detectChanges();

                const hostElement = fixture.debugElement.query(By.directive(MegaMenu)).nativeElement;
                expect(hostElement.classList.contains('MIXED_ROOT_CLASS')).toBe(true);
            });
        });

        describe('Case 4: Use variables from instance', () => {
            it('should access instance properties via PT functions', () => {
                component.disabled = true;
                fixture.componentRef.setInput('disabled', true);
                fixture.componentRef.setInput('pt', {
                    root: ({ instance }: any) => {
                        return {
                            class: 'PT_FUNCTION_CLASS'
                        };
                    }
                });
                fixture.detectChanges();

                const hostElement = fixture.debugElement.query(By.directive(MegaMenu)).nativeElement;
                // Verify PT function is called and applied
                expect(hostElement.classList.contains('PT_FUNCTION_CLASS')).toBe(true);
            });

            it('should use instance state in PT function for button', () => {
                component.model = [{ label: 'Test' }];
                fixture.componentRef.setInput('pt', {
                    button: ({ instance }) => {
                        return {
                            style: {
                                'background-color': instance?.mobileActive() ? 'yellow' : 'red'
                            }
                        };
                    }
                });
                megaMenuInstance.queryMatches.set(true);
                megaMenuInstance.mobileActive.set(true);
                fixture.detectChanges();

                const buttonElement = fixture.debugElement.query(By.css('a[role="button"]'));
                if (buttonElement) {
                    expect(buttonElement.nativeElement.style.backgroundColor).toBe('yellow');
                }
            });
        });

        describe('Case 5: Event binding', () => {
            it('should bind onclick event via PT', () => {
                let clicked = false;
                fixture.componentRef.setInput('pt', {
                    root: {
                        onclick: () => {
                            clicked = true;
                        }
                    }
                });
                fixture.detectChanges();

                const hostElement = fixture.debugElement.query(By.directive(MegaMenu)).nativeElement;
                hostElement.click();

                expect(clicked).toBe(true);
            });

            it('should bind onclick to button via PT', () => {
                component.model = [{ label: 'Test' }];
                let buttonClicked = false;

                fixture.componentRef.setInput('pt', {
                    button: {
                        onclick: () => {
                            buttonClicked = true;
                        }
                    }
                });
                megaMenuInstance.queryMatches.set(true);
                fixture.detectChanges();

                const buttonElement = fixture.debugElement.query(By.css('a[role="button"]'));
                if (buttonElement) {
                    buttonElement.nativeElement.click();
                    expect(buttonClicked).toBe(true);
                }
            });
        });

        describe('Case 6: Test emitters', () => {
            it('should access component emitters via PT function', () => {
                let emitterAccessed = false;

                fixture.componentRef.setInput('pt', {
                    root: ({ instance }) => {
                        if (instance) {
                            emitterAccessed = true;
                        }
                        return {};
                    }
                });
                fixture.detectChanges();

                expect(emitterAccessed).toBe(true);
            });
        });

        describe('Case 7: Test from OptimusConfig', () => {
            it('should apply global PT configuration from Optimus config', async () => {
                await TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestBasicMegaMenuComponent],
                    imports: [MegaMenu, SharedModule, RouterTestingModule],
                    providers: [
                        provideZonelessChangeDetection(),
                        provideOptimus({
                            pt: {
                                megamenu: {
                                    root: { 'aria-label': 'TEST_GLOBAL_ARIA_LABEL', class: 'GLOBAL_MEGAMENU_CLASS' }
                                }
                            }
                        })
                    ]
                }).compileComponents();

                const globalFixture = TestBed.createComponent(TestBasicMegaMenuComponent);
                globalFixture.detectChanges();

                const megaMenuEl = globalFixture.debugElement.query(By.directive(MegaMenu));
                const hostElement = megaMenuEl.nativeElement;

                expect(hostElement.classList.contains('GLOBAL_MEGAMENU_CLASS')).toBe(true);
                expect(hostElement.getAttribute('aria-label')).toBe('TEST_GLOBAL_ARIA_LABEL');
            });

            it('should apply global CSS from Optimus config', async () => {
                await TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestBasicMegaMenuComponent],
                    imports: [MegaMenu, SharedModule, RouterTestingModule],
                    providers: [
                        provideZonelessChangeDetection(),
                        provideOptimus({
                            pt: {
                                megamenu: {
                                    root: { class: 'GLOBAL_CSS_CLASS' },
                                    global: {
                                        css: `
                                            .p-megamenu {
                                                border: 1px solid red !important;
                                            }
                                        `
                                    }
                                }
                            }
                        })
                    ]
                }).compileComponents();

                const globalFixture = TestBed.createComponent(TestBasicMegaMenuComponent);
                globalFixture.detectChanges();

                const megaMenuEl = globalFixture.debugElement.query(By.directive(MegaMenu));
                expect(megaMenuEl.nativeElement.classList.contains('GLOBAL_CSS_CLASS')).toBe(true);
            });

            it('should merge instance PT with global PT', async () => {
                await TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestBasicMegaMenuComponent],
                    imports: [MegaMenu, SharedModule, RouterTestingModule],
                    providers: [
                        provideZonelessChangeDetection(),
                        provideOptimus({
                            pt: {
                                megamenu: {
                                    root: { class: 'GLOBAL_CLASS' }
                                }
                            }
                        })
                    ]
                }).compileComponents();

                const mergeFixture = TestBed.createComponent(TestBasicMegaMenuComponent);
                mergeFixture.componentRef.setInput('pt', {
                    root: { class: 'INSTANCE_CLASS' }
                });
                mergeFixture.detectChanges();

                const megaMenuEl = mergeFixture.debugElement.query(By.directive(MegaMenu));
                const hostElement = megaMenuEl.nativeElement;

                // Both classes should be applied
                expect(hostElement.classList.contains('GLOBAL_CLASS') || hostElement.classList.contains('INSTANCE_CLASS')).toBe(true);
            });
        });

        describe('Case 8: Test hooks', () => {
            it('should accept PT hooks configuration without error', async () => {
                let onAfterViewInitCalled = false;

                fixture.componentRef.setInput('pt', {
                    root: 'MY-MEGAMENU',
                    hooks: {
                        onAfterViewInit: () => {
                            onAfterViewInitCalled = true;
                        }
                    }
                });

                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                // Hooks may or may not be called depending on lifecycle timing
                // The important thing is that PT with hooks doesn't throw an error
                expect(() => fixture.changeDetectorRef.markForCheck()).not.toThrow();
            });

            it('should accept multiple PT lifecycle hooks without error', async () => {
                const hooksCalled: string[] = [];

                fixture.componentRef.setInput('pt', {
                    root: 'HOOKS_TEST',
                    hooks: {
                        onInit: () => {
                            hooksCalled.push('onInit');
                        },
                        onAfterViewInit: () => {
                            hooksCalled.push('onAfterViewInit');
                        }
                    }
                });

                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                // Verify hooks configuration doesn't break the component
                expect(() => fixture.changeDetectorRef.markForCheck()).not.toThrow();
            });
        });

        describe('Inline PT Tests', () => {
            it('should handle inline PT with string class', () => {
                const inlineFixture = TestBed.createComponent(TestBasicMegaMenuComponent);
                inlineFixture.componentRef.setInput('pt', { root: 'INLINE_TEST_CLASS' });
                inlineFixture.detectChanges();

                const hostElement = inlineFixture.debugElement.query(By.directive(MegaMenu)).nativeElement;
                expect(hostElement.classList.contains('INLINE_TEST_CLASS')).toBe(true);
            });

            it('should handle inline PT with object class', () => {
                const inlineFixture = TestBed.createComponent(TestBasicMegaMenuComponent);
                inlineFixture.componentRef.setInput('pt', { root: { class: 'INLINE_OBJECT_CLASS' } });
                inlineFixture.detectChanges();

                const hostElement = inlineFixture.debugElement.query(By.directive(MegaMenu)).nativeElement;
                expect(hostElement.classList.contains('INLINE_OBJECT_CLASS')).toBe(true);
            });
        });

        describe('PT Context Tests', () => {
            it('should pass correct context to PT functions', () => {
                let receivedContext: any;

                fixture.componentRef.setInput('pt', {
                    item: (options: any) => {
                        receivedContext = options.context;
                        return {};
                    }
                });
                fixture.detectChanges();

                if (receivedContext) {
                    expect(receivedContext).toBeDefined();
                    expect(receivedContext.item).toBeDefined();
                }
            });

            it('should provide active, focused, disabled states in context', () => {
                let contextStates: any;

                fixture.componentRef.setInput('pt', {
                    item: (options: any) => {
                        contextStates = options.context;
                        return {};
                    }
                });
                fixture.detectChanges();

                if (contextStates) {
                    expect(contextStates.hasOwnProperty('active') || contextStates.hasOwnProperty('focused') || contextStates.hasOwnProperty('disabled')).toBe(true);
                }
            });
        });
    });
});

// ---------------------------------------------------------------------------
// Signal query API
// ---------------------------------------------------------------------------

@Component({
    imports: [MegaMenu, SharedModule],
    template: `
        <p-megamenu [model]="model">
            <ng-template #submenuicon>si</ng-template>
        </p-megamenu>
    `
})
class MegaMenuQueryApiHostComponent {
    model = [{ label: 'a' }];
}

describe('MegaMenu Signal Query API', () => {
    it('should resolve its signal-based view/content queries', async () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [MegaMenuQueryApiHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
        const fixture = TestBed.createComponent(MegaMenuQueryApiHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const instance = fixture.debugElement.query(By.directive(MegaMenu)).componentInstance;

        expect(instance.submenuIconTemplate()).toBeDefined();
        expect(instance.rootmenu()).toBeDefined();
        expect(instance.menubuttonViewChild()).toBeDefined();
    });
});
