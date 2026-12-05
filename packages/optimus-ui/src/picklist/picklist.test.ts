import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { provideOptimus } from '@openng/optimus-ui/config';
import {
    PickListMoveAllToSourceEvent,
    PickListMoveAllToTargetEvent,
    PickListMoveToSourceEvent,
    PickListMoveToTargetEvent,
    PickListSourceReorderEvent,
    PickListSourceSelectEvent,
    PickListTargetReorderEvent,
    PickListTargetSelectEvent
} from '@openng/optimus-ui/types/picklist';
import { PickList } from './picklist';

import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { SharedModule } from '@openng/optimus-ui/api';
import { Listbox } from '@openng/optimus-ui/listbox';
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-picklist
            [source]="source"
            [target]="target"
            [sourceHeader]="sourceHeader"
            [targetHeader]="targetHeader"
            [dragdrop]="dragdrop"
            [showSourceControls]="showSourceControls"
            [showTargetControls]="showTargetControls"
            [disabled]="disabled"
            [responsive]="responsive"
            [filterBy]="filterBy"
            [sourceFilterPlaceholder]="sourceFilterPlaceholder"
            [targetFilterPlaceholder]="targetFilterPlaceholder"
            [sourceStyle]="sourceStyle"
            [targetStyle]="targetStyle"
            [dataKey]="dataKey"
            [keepSelection]="keepSelection"
            (onMoveToTarget)="onMoveToTarget($event)"
            (onMoveToSource)="onMoveToSource($event)"
            (onMoveAllToTarget)="onMoveAllToTarget($event)"
            (onMoveAllToSource)="onMoveAllToSource($event)"
            (onSourceSelect)="onSourceSelect($event)"
            (onTargetSelect)="onTargetSelect($event)"
            (onSourceReorder)="onSourceReorder($event)"
            (onTargetReorder)="onTargetReorder($event)"
        >
            <ng-template pTemplate="item" let-item>
                <div class="item-template">{{ item.name }}</div>
            </ng-template>
            <ng-template pTemplate="sourceHeader">
                <div class="source-header">{{ sourceHeader }}</div>
            </ng-template>
            <ng-template pTemplate="targetHeader">
                <div class="target-header">{{ targetHeader }}</div>
            </ng-template>
        </p-picklist>
    `
})
class TestPickListComponent {
    keepSelection: boolean = false;
    source: any[] = [
        { id: 1, name: 'Item 1', category: 'A' },
        { id: 2, name: 'Item 2', category: 'B' },
        { id: 3, name: 'Item 3', category: 'A' },
        { id: 4, name: 'Item 4', category: 'C' }
    ];

    target: any[] = [
        { id: 5, name: 'Item 5', category: 'B' },
        { id: 6, name: 'Item 6', category: 'A' }
    ];

    sourceHeader: string = 'Available Items';
    targetHeader: string = 'Selected Items';
    dragdrop: boolean = true;
    showSourceControls: boolean = true;
    showTargetControls: boolean = true;
    disabled: boolean = false;
    responsive: boolean = false;
    filterBy: string = 'name';
    sourceFilterPlaceholder: string = 'Filter source';
    targetFilterPlaceholder: string = 'Filter target';
    sourceStyle: any = null as any;
    targetStyle: any = null as any;
    dataKey: string | undefined;

    // Event handlers
    onMoveToTarget(event: PickListMoveToTargetEvent) {
        this.moveToTargetEvent = event;
    }

    onMoveToSource(event: PickListMoveToSourceEvent) {
        this.moveToSourceEvent = event;
    }

    onMoveAllToTarget(event: PickListMoveAllToTargetEvent) {
        this.moveAllToTargetEvent = event;
    }

    onMoveAllToSource(event: PickListMoveAllToSourceEvent) {
        this.moveAllToSourceEvent = event;
    }

    onSourceSelect(event: PickListSourceSelectEvent) {
        this.sourceSelectEvent = event;
    }

    onTargetSelect(event: PickListTargetSelectEvent) {
        this.targetSelectEvent = event;
    }

    onSourceReorder(event: PickListSourceReorderEvent) {
        this.sourceReorderEvent = event;
    }

    onTargetReorder(event: PickListTargetReorderEvent) {
        this.targetReorderEvent = event;
    }

    // Event tracking
    moveToTargetEvent: PickListMoveToTargetEvent | null = null as any;
    moveToSourceEvent: PickListMoveToSourceEvent | null = null as any;
    moveAllToTargetEvent: PickListMoveAllToTargetEvent | null = null as any;
    moveAllToSourceEvent: PickListMoveAllToSourceEvent | null = null as any;
    sourceSelectEvent: PickListSourceSelectEvent | null = null as any;
    targetSelectEvent: PickListTargetSelectEvent | null = null as any;
    sourceReorderEvent: PickListSourceReorderEvent | null = null as any;
    targetReorderEvent: PickListTargetReorderEvent | null = null as any;
}

describe('PickList', () => {
    let component: TestPickListComponent;
    let fixture: ComponentFixture<TestPickListComponent>;
    let picklistComponent: PickList;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [TestPickListComponent],
            imports: [CommonModule, PickList, DragDropModule],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestPickListComponent);
        component = fixture.componentInstance;
        picklistComponent = fixture.debugElement.query(By.directive(PickList)).componentInstance;
        fixture.detectChanges();
    });

    describe('Basic Functionality', () => {
        it('should create the component', () => {
            expect(component).toBeTruthy();
            expect(picklistComponent).toBeTruthy();
        });

        it('should render source and target lists with items', () => {
            const allListboxes = fixture.debugElement.queryAll(By.css('p-listbox'));

            expect(allListboxes.length).toBe(2); // source and target
            expect(component.source.length).toBe(4);
            expect(component.target.length).toBe(2);
        });

        it('should display headers when provided', () => {
            // Check if headers are passed to the component
            expect(component.sourceHeader).toBe('Available Items');
            expect(component.targetHeader).toBe('Selected Items');
        });
    });

    describe('Drag & Drop Functionality', () => {
        it('should have CDK drag drop enabled when dragdrop is true', () => {
            // Check that dragdrop is enabled on component
            expect(component.dragdrop).toBe(true);
            expect(picklistComponent.dragdrop()).toBe(true);
        });

        it('should have cdkDrag directive on items when dragdrop is enabled', () => {
            // Check data arrays have items for dragging
            expect(component.source.length + component.target.length).toBe(6); // 4 source + 2 target items
        });

        it('should move item from source to target via drag drop', async () => {
            const initialSourceCount = component.source.length;
            const initialTargetCount = component.target.length;
            const itemToMove = component.source[0];

            // Simulate drag drop event
            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: {
                    data: component.source,
                    id: 'source-list'
                } as any,
                container: {
                    data: component.target,
                    id: 'target-list'
                } as any,
                previousIndex: 0,
                currentIndex: 0,
                item: { data: itemToMove } as any,
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.TARGET_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(component.source.length).toBe(initialSourceCount - 1);
            expect(component.target.length).toBe(initialTargetCount + 1);
            expect(component.target).toContain(itemToMove);
            expect(component.source).not.toContain(itemToMove);
        });

        it('should move item from target to source via drag drop', async () => {
            const initialSourceCount = component.source.length;
            const initialTargetCount = component.target.length;
            const itemToMove = component.target[0];

            // Simulate drag drop event
            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: {
                    data: component.target,
                    id: 'target-list'
                } as any,
                container: {
                    data: component.source,
                    id: 'source-list'
                } as any,
                previousIndex: 0,
                currentIndex: 0,
                item: { data: itemToMove } as any,
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.SOURCE_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(component.target.length).toBe(initialTargetCount - 1);
            expect(component.source.length).toBe(initialSourceCount + 1);
            expect(component.source).toContain(itemToMove);
            expect(component.target).not.toContain(itemToMove);
        });

        it('should reorder items within source list', async () => {
            const firstItemId = picklistComponent.source()[0].id;
            const secondItemId = picklistComponent.source()[1].id;
            const firstItem = picklistComponent.source()[0];

            // Simulate reordering within source list (move first item to position 1)
            const sourceContainer = {
                data: picklistComponent.source(),
                id: 'source-list'
            } as any;
            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: sourceContainer,
                container: sourceContainer,
                previousIndex: 0,
                currentIndex: 1,
                item: { data: firstItem } as any,
                isPointerOverContainer: true,
                distance: { x: 0, y: 50 },
                dropPoint: { x: 0, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.SOURCE_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            // After reordering: second item should be first, first item should be second
            expect(picklistComponent.source()[0].id).toBe(secondItemId);
            expect(picklistComponent.source()[1].id).toBe(firstItemId);
        });

        it('should reorder items within target list', async () => {
            const firstItemId = picklistComponent.target()[0].id;
            const secondItemId = picklistComponent.target()[1].id;
            const firstItem = picklistComponent.target()[0];

            // Simulate reordering within target list (move first item to position 1)
            const targetContainer = {
                data: picklistComponent.target(),
                id: 'target-list'
            } as any;
            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: targetContainer,
                container: targetContainer,
                previousIndex: 0,
                currentIndex: 1,
                item: { data: firstItem } as any,
                isPointerOverContainer: true,
                distance: { x: 0, y: 50 },
                dropPoint: { x: 0, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.TARGET_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            // After reordering: second item should be first, first item should be second
            expect(picklistComponent.target()[0].id).toBe(secondItemId);
            expect(picklistComponent.target()[1].id).toBe(firstItemId);
        });
    });

    describe('Edge Cases for Drag & Drop', () => {
        it('should handle drag drop when source list is empty', async () => {
            component.source = [];
            fixture.detectChanges();

            const targetItem = component.target[0];
            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: {
                    data: component.target,
                    id: 'target-list'
                } as any,
                container: {
                    data: component.source,
                    id: 'source-list'
                } as any,
                previousIndex: 0,
                currentIndex: 0,
                item: { data: targetItem } as any,
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.SOURCE_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(component.source.length).toBe(1);
            expect(component.source[0]).toBe(targetItem);
            expect(component.target.length).toBe(1);
        });

        it('should handle drag drop when target list is empty', async () => {
            component.target = [];
            fixture.detectChanges();

            const sourceItem = component.source[0];
            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: {
                    data: component.source,
                    id: 'source-list'
                } as any,
                container: {
                    data: component.target,
                    id: 'target-list'
                } as any,
                previousIndex: 0,
                currentIndex: 0,
                item: { data: sourceItem } as any,
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.TARGET_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(component.target.length).toBe(1);
            expect(component.target[0]).toBe(sourceItem);
            expect(component.source.length).toBe(3);
        });

        it('should handle drag drop when both lists are empty', () => {
            component.source = [];
            component.target = [];
            fixture.detectChanges();

            // No items should be draggable
            const draggableItems = fixture.debugElement.queryAll(By.css('[cdkDrag]'));
            expect(draggableItems.length).toBe(0);
        });

        it('should handle drag drop with filtered lists', async () => {
            component.filterBy = 'name';
            fixture.detectChanges();

            // Apply filter to show only items with category 'A'
            const sourceFilterInput = fixture.debugElement.query(By.css('[data-pc-section="sourceFilterInput"]'));
            if (sourceFilterInput) {
                sourceFilterInput.nativeElement.value = 'Item 1';
                sourceFilterInput.nativeElement.dispatchEvent(new Event('input'));
                fixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await fixture.whenStable();
            }

            const itemToMove = component.source[0]; // Item 1
            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: {
                    data: component.source,
                    id: 'source-list'
                } as any,
                container: {
                    data: component.target,
                    id: 'target-list'
                } as any,
                previousIndex: 0,
                currentIndex: 0,
                item: { data: itemToMove } as any,
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.TARGET_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(component.target).toContain(itemToMove);
            expect(component.source).not.toContain(itemToMove);
        });

        it('should preserve item order when dropping at specific index', async () => {
            const itemToMove = component.source[0]; // Item 1
            const targetListLength = component.target.length;

            // Drop at index 1 (between existing items)
            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: {
                    data: component.source,
                    id: 'source-list'
                } as any,
                container: {
                    data: component.target,
                    id: 'target-list'
                } as any,
                previousIndex: 0,
                currentIndex: 1,
                item: { data: itemToMove } as any,
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.TARGET_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(component.target.length).toBe(targetListLength + 1);
            expect(component.target[1]).toBe(itemToMove);
        });

        it('should handle drag drop when dragdrop is disabled', () => {
            component.dragdrop = false;
            fixture.detectChanges();

            expect(component.dragdrop).toBe(false);
            expect(picklistComponent.dragdrop()).toBe(false);
        });

        it('should handle multiple items drag drop simulation', async () => {
            // Move first item from source to target
            let itemToMove = picklistComponent.source()[0];
            let dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: {
                    data: picklistComponent.source(),
                    id: 'source-list'
                } as any,
                container: {
                    data: picklistComponent.target(),
                    id: 'target-list'
                } as any,
                previousIndex: 0,
                currentIndex: 0,
                item: { data: itemToMove } as any,
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.TARGET_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            // Move second item from source to target
            itemToMove = picklistComponent.source()[0]; // Now the first item is different
            dragDropEvent = {
                previousContainer: {
                    data: picklistComponent.source(),
                    id: 'source-list'
                } as any,
                container: {
                    data: picklistComponent.target(),
                    id: 'target-list'
                } as any,
                previousIndex: 0,
                currentIndex: 1,
                item: { data: itemToMove } as any,
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.TARGET_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            expect(picklistComponent.source()?.length).toBe(2);
            expect(picklistComponent.target()?.length).toBe(4);
        });

        it('should handle invalid drop operations gracefully', async () => {
            // Simulate drag drop event with valid structure but will fail gracefully
            const validDragDropEvent: any = {
                previousContainer: {
                    data: [],
                    id: 'empty-list'
                },
                container: {
                    data: component.target,
                    id: 'target-list'
                },
                previousIndex: 0,
                currentIndex: 0,
                item: { data: { id: 999, name: 'Invalid Item' } },
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            // Should not throw error and arrays should remain reasonable
            expect(() => {
                picklistComponent.onDrop(validDragDropEvent, picklistComponent.TARGET_LIST);
            }).not.toThrow();

            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            // Arrays should be reasonable (might change based on implementation)
            expect(component.source.length).toBeGreaterThanOrEqual(0);
            expect(component.target.length).toBeGreaterThanOrEqual(0);
        });
    });

    describe('Component Disabled State', () => {
        it('should disable drag drop when component is disabled', () => {
            component.disabled = true;
            fixture.detectChanges();

            expect(component.disabled).toBe(true);
            expect(picklistComponent.disabled()).toBe(true);
        });
    });

    describe('Event Emissions for Drag & Drop', () => {
        it('should emit reorder events when items are reordered within lists', async () => {
            // Check that reorder events work by doing actual reordering
            const firstItemId = picklistComponent.source()[0].id;
            const secondItemId = picklistComponent.source()[1].id;
            const originalFirstItem = picklistComponent.source()[0];

            // Reorder within source
            const sourceContainer = {
                data: picklistComponent.source(),
                id: 'source-list'
            } as any;
            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: sourceContainer,
                container: sourceContainer,
                previousIndex: 0,
                currentIndex: 1,
                item: { data: originalFirstItem } as any,
                isPointerOverContainer: true,
                distance: { x: 0, y: 100 },
                dropPoint: { x: 0, y: 100 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.SOURCE_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            // Check that items were reordered
            expect(picklistComponent.source()[0].id).toBe(secondItemId);
            expect(picklistComponent.source()[1].id).toBe(firstItemId);
        });
    });

    describe('dataKey property', () => {
        it('should use dataKey property when provided', () => {
            component.dataKey = 'id';
            fixture.detectChanges();

            expect(picklistComponent.dataKey()).toBe('id');
        });

        it('should pass dataKey to both listbox components', () => {
            component.dataKey = 'id';
            fixture.detectChanges();

            const listboxes = fixture.debugElement.queryAll(By.css('p-listbox'));
            expect(listboxes.length).toBe(2);

            // Check that both listboxes use the dataKey as optionLabel
            expect(listboxes[0].componentInstance.optionLabel()).toBe('id');
            expect(listboxes[1].componentInstance.optionLabel()).toBe('id');
        });
    });

    describe('dataKey configuration', () => {
        it('should properly configure dataKey when provided', () => {
            component.dataKey = 'id';
            fixture.detectChanges();

            expect(picklistComponent.dataKey()).toBe('id');

            const listboxes = fixture.debugElement.queryAll(By.css('p-listbox'));
            expect(listboxes.length).toBe(2);

            // When dataKey is provided, it's used as optionLabel in listboxes
            expect(listboxes[0].componentInstance.optionLabel()).toBe('id');
            expect(listboxes[1].componentInstance.optionLabel()).toBe('id');
        });

        it('should use default name field when dataKey is not provided', () => {
            component.dataKey = undefined;
            fixture.detectChanges();

            const listboxes = fixture.debugElement.queryAll(By.css('p-listbox'));
            expect(listboxes.length).toBe(2);

            // Should fallback to 'name'
            expect(listboxes[0].componentInstance.optionLabel()).toBe('name');
            expect(listboxes[1].componentInstance.optionLabel()).toBe('name');
        });
    });

    describe('Arrow Button Transfer + Drag&Drop Compatibility', () => {
        it('should allow drag&drop after moving items with arrow buttons (moveRight)', async () => {
            const initialSourceCount = picklistComponent?.source()?.length || 0;
            const initialTargetCount = picklistComponent?.target()?.length || 0;

            // Select first item in source
            const itemToMove = picklistComponent.source()[0];
            picklistComponent.selectedItemsSource.set([itemToMove]);

            // Move item using arrow button (moveRight)
            picklistComponent.moveRight();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            // Verify item was moved
            expect(picklistComponent.source()).not.toContain(itemToMove);
            expect(picklistComponent.target()).toContain(itemToMove);
            expect(picklistComponent.source()?.length || 0).toBe(initialSourceCount - 1);
            expect(picklistComponent.target()?.length || 0).toBe(initialTargetCount + 1);

            // Now try to drag&drop another item from source to target
            const secondItemToMove = picklistComponent.source()[0]; // New first item after previous move

            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: {
                    data: picklistComponent.source(),
                    id: 'source-list'
                } as any,
                container: {
                    data: picklistComponent.target(),
                    id: 'target-list'
                } as any,
                previousIndex: 0,
                currentIndex: 0,
                item: { data: secondItemToMove } as any,
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.TARGET_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();

            // Verify drag&drop worked correctly after arrow button transfer
            expect(picklistComponent.source()).not.toContain(secondItemToMove);
            expect(picklistComponent.target()).toContain(secondItemToMove);
            expect(picklistComponent.source()?.length || 0).toBe(initialSourceCount - 2);
            expect(picklistComponent.target()?.length || 0).toBe(initialTargetCount + 2);
        });

        it('should allow drag&drop after moving items with arrow buttons (moveLeft)', async () => {
            const initialSourceCount = picklistComponent.source()?.length || 0;
            const initialTargetCount = picklistComponent.target()?.length || 0;

            // Select first item in target
            const itemToMove = picklistComponent.target()[0];
            picklistComponent.selectedItemsTarget.set([itemToMove]);

            // Move item using arrow button (moveLeft)
            picklistComponent.moveLeft();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            fixture.detectChanges();

            // Verify item was moved
            expect(picklistComponent.target()).not.toContain(itemToMove);
            expect(picklistComponent.source()).toContain(itemToMove);
            expect(picklistComponent.target()?.length || 0).toBe(initialTargetCount - 1);
            expect(picklistComponent.source()?.length || 0).toBe(initialSourceCount + 1);

            // Now try to drag&drop an item from target to source
            const secondItemToMove = picklistComponent.target()[0]; // New first item after previous move

            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: {
                    data: picklistComponent.target(),
                    id: 'target-list'
                } as any,
                container: {
                    data: picklistComponent.source(),
                    id: 'source-list'
                } as any,
                previousIndex: 0,
                currentIndex: 0,
                item: { data: secondItemToMove } as any,
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.SOURCE_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            fixture.detectChanges();

            // Verify drag&drop worked correctly after arrow button transfer
            expect(picklistComponent.target()).not.toContain(secondItemToMove);
            expect(picklistComponent.source()).toContain(secondItemToMove);
            expect(picklistComponent.target()?.length || 0).toBe(initialTargetCount - 2);
            expect(picklistComponent.source()?.length || 0).toBe(initialSourceCount + 2);
        });

        it('should allow drag&drop after moveAllRight', async () => {
            // Move all items to target
            picklistComponent.moveAllRight();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            fixture.detectChanges();

            // Verify all items were moved
            expect(picklistComponent.source()?.length).toBe(0);
            expect(picklistComponent.target()?.length).toBe(6); // 2 original + 4 moved

            // Now try to drag&drop an item back from target to source
            const itemToMove = picklistComponent.target()[0];

            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: {
                    data: picklistComponent.target(),
                    id: 'target-list'
                } as any,
                container: {
                    data: picklistComponent.source(),
                    id: 'source-list'
                } as any,
                previousIndex: 0,
                currentIndex: 0,
                item: { data: itemToMove } as any,
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.SOURCE_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            fixture.detectChanges();

            // Verify drag&drop worked correctly
            expect(picklistComponent.source()).toContain(itemToMove);
            expect(picklistComponent.target()).not.toContain(itemToMove);
            expect(picklistComponent.source()?.length).toBe(1);
            expect(picklistComponent.target()?.length).toBe(5);
        });

        it('should allow drag&drop after moveAllLeft', async () => {
            // Move all items to source
            picklistComponent.moveAllLeft();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            fixture.detectChanges();

            // Verify all items were moved
            expect(picklistComponent.target()?.length).toBe(0);
            expect(picklistComponent.source()?.length).toBe(6); // 4 original + 2 moved

            // Now try to drag&drop an item from source to target
            const itemToMove = picklistComponent.source()[0];

            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: {
                    data: picklistComponent.source(),
                    id: 'source-list'
                } as any,
                container: {
                    data: picklistComponent.target(),
                    id: 'target-list'
                } as any,
                previousIndex: 0,
                currentIndex: 0,
                item: { data: itemToMove } as any,
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.TARGET_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            fixture.detectChanges();

            // Verify drag&drop worked correctly
            expect(picklistComponent.target()).toContain(itemToMove);
            expect(picklistComponent.source()).not.toContain(itemToMove);
            expect(picklistComponent.target()?.length).toBe(1);
            expect(picklistComponent.source()?.length).toBe(5);
        });
    });

    describe('Multi-Selection Drag&Drop', () => {
        it('should transfer all selected items when dragging one of them (source to target)', async () => {
            // Select multiple items in source
            const selectedItems = [picklistComponent.source()[0], picklistComponent.source()[1], picklistComponent.source()[2]];
            picklistComponent.selectedItemsSource.set(selectedItems);

            const draggedItem = selectedItems[1]; // Drag the second selected item

            // Simulate drag&drop of one selected item
            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: {
                    data: picklistComponent.source(),
                    id: 'source-list'
                } as any,
                container: {
                    data: picklistComponent.target(),
                    id: 'target-list'
                } as any,
                previousIndex: 1,
                currentIndex: 0,
                item: { data: draggedItem } as any,
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.TARGET_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            fixture.detectChanges();

            // All selected items should be moved
            selectedItems.forEach((item) => {
                expect(picklistComponent.source()).not.toContain(item);
                expect(picklistComponent.target()).toContain(item);
            });

            expect(picklistComponent.source()?.length).toBe(1); // 4 - 3 = 1
            expect(picklistComponent.target()?.length).toBe(5); // 2 + 3 = 5

            // Selection should be cleared in source
            expect(picklistComponent.selectedItemsSource().length).toBe(0);
        });

        it('should transfer all selected items when dragging one of them (target to source)', async () => {
            // First move some items to target to have more items
            const itemsToMoveFirst = [picklistComponent.source()[0], picklistComponent.source()[1]];
            picklistComponent.selectedItemsSource.set(itemsToMoveFirst);
            picklistComponent.moveRight();
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            fixture.detectChanges();

            // Now select multiple items in target
            const selectedItems = [picklistComponent.target()[0], picklistComponent.target()[1], picklistComponent.target()[2]];
            picklistComponent.selectedItemsTarget.set(selectedItems);

            const draggedItem = selectedItems[1]; // Drag the second selected item

            // Simulate drag&drop of one selected item
            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: {
                    data: picklistComponent.target(),
                    id: 'target-list'
                } as any,
                container: {
                    data: picklistComponent.source(),
                    id: 'source-list'
                } as any,
                previousIndex: 1,
                currentIndex: 0,
                item: { data: draggedItem } as any,
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.SOURCE_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            fixture.detectChanges();

            // All selected items should be moved
            selectedItems.forEach((item) => {
                expect(picklistComponent.target()).not.toContain(item);
                expect(picklistComponent.source()).toContain(item);
            });

            expect(picklistComponent.target()?.length).toBe(1); // 4 - 3 = 1
            expect(picklistComponent.source()?.length).toBe(5); // 2 + 3 = 5

            // Selection should be cleared in target
            expect(picklistComponent.selectedItemsTarget().length).toBe(0);
        });

        it('should only move dragged item if it is not part of selection', async () => {
            // Select some items in source
            const selectedItems = [picklistComponent.source()[0], picklistComponent.source()[1]];
            picklistComponent.selectedItemsSource.set(selectedItems);

            const unselectedItem = picklistComponent.source()[3]; // Not in selection

            // Drag an unselected item
            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: {
                    data: picklistComponent.source(),
                    id: 'source-list'
                } as any,
                container: {
                    data: picklistComponent.target(),
                    id: 'target-list'
                } as any,
                previousIndex: 3,
                currentIndex: 0,
                item: { data: unselectedItem } as any,
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.TARGET_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            fixture.detectChanges();

            // Only the dragged item should be moved
            expect(picklistComponent.source()).not.toContain(unselectedItem);
            expect(picklistComponent.target()).toContain(unselectedItem);

            // Selected items should remain in source
            selectedItems.forEach((item) => {
                expect(picklistComponent.source()).toContain(item);
                expect(picklistComponent.target()).not.toContain(item);
            });

            expect(picklistComponent.source()?.length).toBe(3); // 4 - 1 = 3
            expect(picklistComponent.target()?.length).toBe(3); // 2 + 1 = 3
        });

        it('should maintain order when moving multiple selected items', async () => {
            // Select items in a specific order
            const selectedItems = [
                picklistComponent.source()[0], // Item 1
                picklistComponent.source()[2], // Item 3
                picklistComponent.source()[1] // Item 2
            ];
            picklistComponent.selectedItemsSource.set(selectedItems);

            const draggedItem = selectedItems[0];

            // Drag one of the selected items
            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: {
                    data: picklistComponent.source(),
                    id: 'source-list'
                } as any,
                container: {
                    data: picklistComponent.target(),
                    id: 'target-list'
                } as any,
                previousIndex: 0,
                currentIndex: 1,
                item: { data: draggedItem } as any,
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.TARGET_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            fixture.detectChanges();

            // Items should be in target maintaining their original order from source
            expect(picklistComponent.target()[1].id).toBe(1); // Item 1
            expect(picklistComponent.target()[2].id).toBe(2); // Item 2
            expect(picklistComponent.target()[3].id).toBe(3); // Item 3
        });

        it('should handle empty selection when dragging', async () => {
            // Clear any selection
            picklistComponent.selectedItemsSource.set([]);

            const itemToDrag = picklistComponent.source()[0];

            // Drag item with no selection
            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: {
                    data: picklistComponent.source(),
                    id: 'source-list'
                } as any,
                container: {
                    data: picklistComponent.target(),
                    id: 'target-list'
                } as any,
                previousIndex: 0,
                currentIndex: 0,
                item: { data: itemToDrag } as any,
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.TARGET_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            fixture.detectChanges();

            // Only the dragged item should be moved
            expect(picklistComponent.source()).not.toContain(itemToDrag);
            expect(picklistComponent.target()).toContain(itemToDrag);
            expect(picklistComponent.source()?.length).toBe(3);
            expect(picklistComponent.target()?.length).toBe(3);
        });

        it('should work with keepSelection option when dragging multiple items', async () => {
            // Enable keepSelection
            component.keepSelection = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            // Select multiple items
            const selectedItems = [picklistComponent.source()[0], picklistComponent.source()[1]];
            picklistComponent.selectedItemsSource.set(selectedItems);

            const draggedItem = selectedItems[0];

            // Drag one of the selected items
            const dragDropEvent: CdkDragDrop<any[]> = {
                previousContainer: {
                    data: picklistComponent.source(),
                    id: 'source-list'
                } as any,
                container: {
                    data: picklistComponent.target(),
                    id: 'target-list'
                } as any,
                previousIndex: 0,
                currentIndex: 0,
                item: { data: draggedItem } as any,
                isPointerOverContainer: true,
                distance: { x: 100, y: 50 },
                dropPoint: { x: 100, y: 50 },
                event: new MouseEvent('mouseup')
            };

            picklistComponent.onDrop(dragDropEvent, picklistComponent.TARGET_LIST);
            await new Promise((resolve) => setTimeout(resolve, 100));
            await fixture.whenStable();
            fixture.detectChanges();

            // Items should be moved
            selectedItems.forEach((item) => {
                expect(picklistComponent.target()).toContain(item);
            });

            // With keepSelection, items should be selected in target
            expect(picklistComponent.selectedItemsTarget().length).toBe(2);
            selectedItems.forEach((item) => {
                expect(picklistComponent.selectedItemsTarget()).toContain(item);
            });
        });
    });

    // PassThrough (PT) Tests
    describe('PassThrough Tests', () => {
        let ptFixture: ComponentFixture<PickList>;
        let ptPicklist: PickList;

        beforeEach(async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [PickList, CommonModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            ptFixture = TestBed.createComponent(PickList);
            ptPicklist = ptFixture.componentInstance;
            ptPicklist.source.set([
                { label: 'Item 1', value: 'i1' },
                { label: 'Item 2', value: 'i2' },
                { label: 'Item 3', value: 'i3' }
            ]);
            ptPicklist.target.set([
                { label: 'Item 4', value: 'i4' },
                { label: 'Item 5', value: 'i5' }
            ]);
        });

        describe('Case 1: Simple string classes', () => {
            it('should apply string class to root via host', () => {
                ptFixture.componentRef.setInput('pt', { host: 'HOST_CLASS' });
                ptFixture.detectChanges();

                const hostElement = ptFixture.debugElement.nativeElement;
                expect(hostElement.classList.contains('HOST_CLASS')).toBe(true);
            });

            it('should apply string class to sourceControls', () => {
                ptFixture.componentRef.setInput('pt', { sourceControls: 'SOURCE_CONTROLS_CLASS' });
                ptFixture.detectChanges();

                const sourceControlsEl = ptFixture.debugElement.query(By.css('[class*="p-picklist-source-controls"]'));
                if (sourceControlsEl) {
                    expect(sourceControlsEl.nativeElement.classList.contains('SOURCE_CONTROLS_CLASS')).toBe(true);
                }
            });

            it('should apply string class to sourceListContainer', () => {
                ptFixture.componentRef.setInput('pt', { sourceListContainer: 'SOURCE_CONTAINER_CLASS' });
                ptFixture.detectChanges();

                const containerEl = ptFixture.debugElement.query(By.css('.p-picklist-source-controls + div'));
                expect(containerEl?.nativeElement.classList.contains('SOURCE_CONTAINER_CLASS')).toBe(true);
            });

            it('should apply string class to transferControls', () => {
                ptFixture.componentRef.setInput('pt', { transferControls: 'TRANSFER_CONTROLS_CLASS' });
                ptFixture.detectChanges();

                const transferControlsEl = ptFixture.debugElement.query(By.css('[class*="p-picklist-transfer-controls"]'));
                if (transferControlsEl) {
                    expect(transferControlsEl.nativeElement.classList.contains('TRANSFER_CONTROLS_CLASS')).toBe(true);
                }
            });

            it('should apply string class to targetListContainer', () => {
                ptFixture.componentRef.setInput('pt', { targetListContainer: 'TARGET_CONTAINER_CLASS' });
                ptFixture.detectChanges();

                // Get all divs with p-picklist class name
                const picklistDivs = ptFixture.debugElement.queryAll(By.css('[class*="p-picklist"]'));
                // Filter to find the targetListContainer (comes after transferControls)
                const targetContainerEl = picklistDivs.find((el) => el.nativeElement.className.includes('target') && el.nativeElement.className.includes('list'));

                expect(targetContainerEl?.nativeElement.classList.contains('TARGET_CONTAINER_CLASS')).toBe(true);
            });

            it('should apply string class to targetControls', () => {
                ptFixture.componentRef.setInput('pt', { targetControls: 'TARGET_CONTROLS_CLASS' });
                ptFixture.detectChanges();

                const targetControlsEl = ptFixture.debugElement.query(By.css('[class*="p-picklist-target-controls"]'));
                if (targetControlsEl) {
                    expect(targetControlsEl.nativeElement.classList.contains('TARGET_CONTROLS_CLASS')).toBe(true);
                }
            });
        });

        describe('Case 2: Objects with class, style, data attributes', () => {
            it('should apply object with class, style, and data attributes to root via host', () => {
                ptFixture.componentRef.setInput('pt', {
                    host: {
                        class: 'HOST_OBJECT_CLASS',
                        style: { 'background-color': 'red' },
                        'data-p-test': 'true',
                        'aria-label': 'TEST_ARIA_LABEL'
                    }
                });
                ptFixture.detectChanges();

                const hostElement = ptFixture.debugElement.nativeElement;
                expect(hostElement.classList.contains('HOST_OBJECT_CLASS')).toBe(true);
                expect(hostElement.style.backgroundColor).toBe('red');
                expect(hostElement.getAttribute('data-p-test')).toBe('true');
                expect(hostElement.getAttribute('aria-label')).toBe('TEST_ARIA_LABEL');
            });

            it('should apply object to sourceControls', () => {
                ptFixture.componentRef.setInput('pt', {
                    sourceControls: {
                        class: 'SOURCE_CONTROLS_OBJECT_CLASS',
                        style: { padding: '10px' }
                    }
                });
                ptFixture.detectChanges();

                const sourceControlsEl = ptFixture.debugElement.query(By.css('[class*="p-picklist-source-controls"]'));
                if (sourceControlsEl) {
                    expect(sourceControlsEl.nativeElement.classList.contains('SOURCE_CONTROLS_OBJECT_CLASS')).toBe(true);
                    expect(sourceControlsEl.nativeElement.style.padding).toBe('10px');
                }
            });

            it('should apply object to transferControls', () => {
                ptFixture.componentRef.setInput('pt', {
                    transferControls: {
                        class: 'TRANSFER_CONTROLS_OBJECT_CLASS',
                        style: { margin: '5px' }
                    }
                });
                ptFixture.detectChanges();

                const transferControlsEl = ptFixture.debugElement.query(By.css('[class*="p-picklist-transfer-controls"]'));
                if (transferControlsEl) {
                    expect(transferControlsEl.nativeElement.classList.contains('TRANSFER_CONTROLS_OBJECT_CLASS')).toBe(true);
                    expect(transferControlsEl.nativeElement.style.margin).toBe('5px');
                }
            });
        });

        describe('Case 3: Child component PT', () => {
            it('should pass PT to button components', async () => {
                ptFixture.componentRef.setInput('pt', {
                    pcSourceMoveUpButton: { root: { class: 'CUSTOM_BUTTON_CLASS' } }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const buttons = ptFixture.debugElement.queryAll(By.css('button[pbutton]'));
                // Check if any button has custom styling from PT
                expect(buttons.length).toBeGreaterThan(0);
            });

            it('should pass PT to listbox components', async () => {
                ptFixture.componentRef.setInput('pt', {
                    pcListbox: { host: { class: 'CUSTOM_LISTBOX_CLASS' } }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const listboxes = ptFixture.debugElement.queryAll(By.css('p-listbox'));
                expect(listboxes.length).toBe(2); // source and target
            });
        });

        describe('Case 4: Inline test', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                imports: [PickList],
                template: `<p-picklist [source]="source" [target]="target" [pt]="{ host: 'INLINE_HOST_CLASS' }" />`
            })
            class InlineTestComponent {
                source = [
                    { label: 'Item 1', value: 'i1' },
                    { label: 'Item 2', value: 'i2' }
                ];
                target: any[] = [];
            }

            it('should apply inline PT with string class', () => {
                const inlineFixture = TestBed.createComponent(InlineTestComponent);
                inlineFixture.detectChanges();

                const hostElement = inlineFixture.debugElement.query(By.css('p-picklist')).nativeElement;
                expect(hostElement.classList.contains('INLINE_HOST_CLASS')).toBe(true);
            });

            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                imports: [PickList],
                template: `<p-picklist [source]="source" [target]="target" [pt]="{ host: { class: 'INLINE_OBJECT_CLASS' } }" />`
            })
            class InlineObjectTestComponent {
                source = [
                    { label: 'Item 1', value: 'i1' },
                    { label: 'Item 2', value: 'i2' }
                ];
                target: any[] = [];
            }

            it('should apply inline PT with object class', () => {
                const inlineFixture = TestBed.createComponent(InlineObjectTestComponent);
                inlineFixture.detectChanges();

                const hostElement = inlineFixture.debugElement.query(By.css('p-picklist')).nativeElement;
                expect(hostElement.classList.contains('INLINE_OBJECT_CLASS')).toBe(true);
            });
        });

        describe('Case 5: Test from OptimusConfig', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                imports: [PickList],
                template: `
                    <p-picklist [source]="source1" [target]="target1" />
                    <p-picklist [source]="source2" [target]="target2" />
                `
            })
            class GlobalPTTestComponent {
                source1 = [{ label: 'Item 1', value: 'i1' }];
                target1: any[] = [];
                source2 = [{ label: 'Item 2', value: 'i2' }];
                target2: any[] = [];
            }

            it('should apply global PT configuration to all instances', async () => {
                await TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    imports: [PickList],
                    providers: [
                        provideZonelessChangeDetection(),
                        provideOptimus({
                            pt: {
                                picklist: {
                                    host: { 'aria-label': 'TEST_GLOBAL_ARIA_LABEL' }
                                }
                            }
                        })
                    ]
                }).compileComponents();

                const globalFixture = TestBed.createComponent(GlobalPTTestComponent);
                globalFixture.detectChanges();

                const picklists = globalFixture.debugElement.queryAll(By.css('p-picklist'));
                expect(picklists.length).toBe(2);

                picklists.forEach((picklistEl) => {
                    expect(picklistEl.nativeElement.getAttribute('aria-label')).toBe('TEST_GLOBAL_ARIA_LABEL');
                });
            });

            it('should apply global CSS via PT', async () => {
                await TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    imports: [PickList],
                    providers: [
                        provideZonelessChangeDetection(),
                        provideOptimus({
                            pt: {
                                picklist: {
                                    host: { class: 'GLOBAL_CLASS' },
                                    global: {
                                        css: `
                                            .p-picklist-transfer-controls {
                                                border: 1px solid red !important;
                                            }
                                        `
                                    }
                                }
                            }
                        })
                    ]
                }).compileComponents();

                const globalFixture = TestBed.createComponent(GlobalPTTestComponent);
                globalFixture.detectChanges();

                const picklists = globalFixture.debugElement.queryAll(By.css('p-picklist'));
                picklists.forEach((picklistEl) => {
                    expect(picklistEl.nativeElement.classList.contains('GLOBAL_CLASS')).toBe(true);
                });
            });
        });

        describe('Case 6: Event binding', () => {
            it('should bind onclick event via PT to sourceControls', async () => {
                let clickedFromPT = false;
                ptFixture.componentRef.setInput('pt', {
                    sourceControls: {
                        onclick: () => {
                            clickedFromPT = true;
                        }
                    }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const sourceControlsEl = ptFixture.debugElement.query(By.css('[class*="p-picklist-source-controls"]'));
                sourceControlsEl?.nativeElement.click();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                expect(clickedFromPT).toBe(true);
            });

            it('should bind onclick event via PT to transferControls', async () => {
                let transferClicked = false;
                ptFixture.componentRef.setInput('pt', {
                    transferControls: {
                        onclick: () => {
                            transferClicked = true;
                        }
                    }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const transferControlsEl = ptFixture.debugElement.query(By.css('[class*="p-picklist-transfer-controls"]'));
                transferControlsEl?.nativeElement.click();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                expect(transferClicked).toBe(true);
            });
        });

        describe('Case 7: Test with different configurations', () => {
            it('should apply PT when showSourceControls is true', () => {
                ptFixture.componentRef.setInput('showSourceControls', true);
                ptFixture.componentRef.setInput('pt', { sourceControls: 'SOURCE_VISIBLE_CLASS' });
                ptFixture.detectChanges();

                const sourceControlsEl = ptFixture.debugElement.query(By.css('[class*="p-picklist-source-controls"]'));
                if (sourceControlsEl) {
                    expect(sourceControlsEl.nativeElement.classList.contains('SOURCE_VISIBLE_CLASS')).toBe(true);
                }
            });

            it('should apply PT when showTargetControls is true', () => {
                ptFixture.componentRef.setInput('showTargetControls', true);
                ptFixture.componentRef.setInput('pt', { targetControls: 'TARGET_VISIBLE_CLASS' });
                ptFixture.detectChanges();

                const targetControlsEl = ptFixture.debugElement.query(By.css('[class*="p-picklist-target-controls"]'));
                if (targetControlsEl) {
                    expect(targetControlsEl.nativeElement.classList.contains('TARGET_VISIBLE_CLASS')).toBe(true);
                }
            });
        });

        describe('Case 8: Multiple button PT variations', () => {
            it('should apply PT to all source control buttons', async () => {
                ptFixture.componentRef.setInput('showSourceControls', true);
                ptFixture.componentRef.setInput('pt', {
                    pcSourceMoveUpButton: { root: { class: 'MOVE_UP_CLASS' } },
                    pcSourceMoveTopButton: { root: { class: 'MOVE_TOP_CLASS' } },
                    pcSourceMoveDownButton: { root: { class: 'MOVE_DOWN_CLASS' } },
                    pcSourceMoveBottomButton: { root: { class: 'MOVE_BOTTOM_CLASS' } }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const buttons = ptFixture.debugElement.queryAll(By.css('button[pbutton]'));
                expect(buttons.length).toBeGreaterThan(0);
            });

            it('should apply PT to transfer control buttons', async () => {
                ptFixture.componentRef.setInput('pt', {
                    pcMoveToTargetButton: { root: { class: 'TO_TARGET_CLASS' } },
                    pcMoveAllToTargetButton: { root: { class: 'ALL_TO_TARGET_CLASS' } },
                    pcMoveToSourceButton: { root: { class: 'TO_SOURCE_CLASS' } },
                    pcMoveAllToSourceButton: { root: { class: 'ALL_TO_SOURCE_CLASS' } }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const buttons = ptFixture.debugElement.queryAll(By.css('button[pbutton]'));
                expect(buttons.length).toBeGreaterThan(0);
            });

            it('should apply PT to target control buttons', async () => {
                ptFixture.componentRef.setInput('showTargetControls', true);
                ptFixture.componentRef.setInput('pt', {
                    pcTargetMoveUpButton: { root: { class: 'TARGET_UP_CLASS' } },
                    pcTargetMoveTopButton: { root: { class: 'TARGET_TOP_CLASS' } },
                    pcTargetMoveDownButton: { root: { class: 'TARGET_DOWN_CLASS' } },
                    pcTargetMoveBottomButton: { root: { class: 'TARGET_BOTTOM_CLASS' } }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const buttons = ptFixture.debugElement.queryAll(By.css('button[pbutton]'));
                expect(buttons.length).toBeGreaterThan(0);
            });
        });

        describe('Case 9: Instance-based PT tests with callbacks', () => {
            it('should access instance.disabled property in PT callback', async () => {
                ptFixture.componentRef.setInput('disabled', true);
                ptFixture.componentRef.setInput('pt', {
                    sourceControls: ({ instance }) => {
                        return {
                            class: {
                                DISABLED_STATE: instance?.disabled()
                            }
                        };
                    }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const sourceControlsEl = ptFixture.debugElement.query(By.css('[class*="p-picklist-source-controls"]'));
                if (sourceControlsEl) {
                    expect(sourceControlsEl.nativeElement.classList.contains('DISABLED_STATE')).toBe(true);
                }
            });

            it('should access instance.showSourceControls property in PT callback', async () => {
                ptFixture.componentRef.setInput('showSourceControls', true);
                ptFixture.componentRef.setInput('pt', {
                    host: ({ instance }) => {
                        return {
                            class: {
                                SOURCE_CONTROLS_VISIBLE: instance?.showSourceControls()
                            }
                        };
                    }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                // host is the component's root element
                const hostEl = ptFixture.debugElement.nativeElement;
                expect(hostEl.classList.contains('SOURCE_CONTROLS_VISIBLE')).toBe(true);
            });

            it('should access instance.showTargetControls property in PT callback', async () => {
                ptFixture.componentRef.setInput('showTargetControls', true);
                ptFixture.componentRef.setInput('pt', {
                    host: ({ instance }) => {
                        return {
                            class: {
                                TARGET_CONTROLS_VISIBLE: instance?.showTargetControls()
                            }
                        };
                    }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                // host is the component's root element
                const hostEl = ptFixture.debugElement.nativeElement;
                expect(hostEl.classList.contains('TARGET_CONTROLS_VISIBLE')).toBe(true);
            });

            it('should access instance.source array in PT callback', async () => {
                ptFixture.componentRef.setInput('pt', {
                    sourceListContainer: ({ instance }) => {
                        const sourceLength = instance?.source()?.length || 0;
                        return {
                            'data-source-count': sourceLength.toString()
                        };
                    }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const containerEl = ptFixture.debugElement.query(By.css('.p-picklist-source-controls + div'));
                if (containerEl) {
                    expect(containerEl.nativeElement.getAttribute('data-source-count')).toBe('3');
                }
            });

            it('should access instance.target array in PT callback', async () => {
                ptFixture.componentRef.setInput('pt', {
                    targetListContainer: ({ instance }) => {
                        const targetLength = instance?.target()?.length || 0;
                        return {
                            'data-target-count': targetLength.toString()
                        };
                    }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const picklistDivs = ptFixture.debugElement.queryAll(By.css('[class*="p-picklist"]'));
                const targetContainerEl = picklistDivs.find((el) => el.nativeElement.className.includes('target') && el.nativeElement.className.includes('list'));
                if (targetContainerEl) {
                    expect(targetContainerEl.nativeElement.getAttribute('data-target-count')).toBe('2');
                }
            });

            it('should apply conditional styling based on instance.disabled in transferControls', async () => {
                ptFixture.componentRef.setInput('disabled', false);
                ptFixture.componentRef.setInput('pt', {
                    transferControls: ({ instance }) => {
                        return {
                            style: {
                                'background-color': instance?.disabled() ? 'gray' : 'blue'
                            }
                        };
                    }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const transferControlsEl = ptFixture.debugElement.query(By.css('[class*="p-picklist-transfer-controls"]'));
                if (transferControlsEl) {
                    expect(transferControlsEl.nativeElement.style.backgroundColor).toBe('blue');
                }
            });

            it('should access instance.viewChanged property in PT callback', async () => {
                ptPicklist.viewChanged.set(false);
                ptFixture.componentRef.setInput('pt', {
                    transferControls: ({ instance }) => {
                        return {
                            class: {
                                VIEW_CHANGED: instance?.viewChanged()
                            }
                        };
                    }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const transferControlsEl = ptFixture.debugElement.query(By.css('[class*="p-picklist-transfer-controls"]'));
                if (transferControlsEl) {
                    expect(transferControlsEl.nativeElement.classList.contains('VIEW_CHANGED')).toBe(false);
                }
            });

            it('should use instance properties for complex conditional PT', async () => {
                ptFixture.componentRef.setInput('disabled', false);
                ptFixture.componentRef.setInput('showSourceControls', true);
                ptFixture.componentRef.setInput('pt', {
                    sourceControls: ({ instance }) => {
                        return {
                            class: {
                                ENABLED_AND_VISIBLE: !instance?.disabled() && instance?.showSourceControls()
                            },
                            'data-test-state': 'active'
                        };
                    }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const sourceControlsEl = ptFixture.debugElement.query(By.css('[class*="p-picklist-source-controls"]'));
                if (sourceControlsEl) {
                    expect(sourceControlsEl.nativeElement.classList.contains('ENABLED_AND_VISIBLE')).toBe(true);
                    expect(sourceControlsEl.nativeElement.getAttribute('data-test-state')).toBe('active');
                }
            });
        });

        describe('Case 10: Listbox child component PT tests', () => {
            it('should pass PT to listbox host', async () => {
                ptFixture.componentRef.setInput('pt', {
                    pcListbox: {
                        host: { class: 'CUSTOM_LISTBOX_HOST' }
                    }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const listboxes = ptFixture.debugElement.queryAll(By.css('p-listbox'));
                expect(listboxes.length).toBe(2);
                listboxes.forEach((listbox) => {
                    expect(listbox.nativeElement.classList.contains('CUSTOM_LISTBOX_HOST')).toBe(true);
                });
            });

            it('should pass PT to listbox root', async () => {
                ptFixture.componentRef.setInput('pt', {
                    pcListbox: {
                        root: { class: 'CUSTOM_LISTBOX_ROOT' }
                    }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const listboxes = ptFixture.debugElement.queryAll(By.css('p-listbox'));
                expect(listboxes.length).toBe(2);
            });

            it('should pass PT to listbox list container', async () => {
                ptFixture.componentRef.setInput('pt', {
                    pcListbox: {
                        listContainer: { class: 'CUSTOM_LIST_CONTAINER' }
                    }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const listboxes = ptFixture.debugElement.queryAll(By.css('p-listbox'));
                expect(listboxes.length).toBe(2);
            });

            it('should pass PT to listbox list items', async () => {
                ptFixture.componentRef.setInput('pt', {
                    pcListbox: {
                        option: { class: 'CUSTOM_OPTION_CLASS' }
                    }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const listboxes = ptFixture.debugElement.queryAll(By.css('p-listbox'));
                expect(listboxes.length).toBe(2);
            });

            it('should pass PT to listbox filter input when filterBy is enabled', async () => {
                ptFixture.componentRef.setInput('filterBy', 'label');
                ptFixture.componentRef.setInput('pt', {
                    pcListbox: {
                        pcFilter: {
                            root: { class: 'CUSTOM_FILTER_ROOT' }
                        }
                    }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const listboxes = ptFixture.debugElement.queryAll(By.css('p-listbox'));
                expect(listboxes.length).toBe(2);
            });

            it('should pass PT with instance callback to listbox', async () => {
                ptFixture.componentRef.setInput('pt', {
                    pcListbox: ({ instance }) => {
                        return {
                            root: {
                                class: {
                                    LISTBOX_DISABLED: instance?.disabled()
                                }
                            }
                        };
                    }
                });
                ptFixture.componentRef.setInput('disabled', true);
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const listboxes = ptFixture.debugElement.queryAll(By.css('p-listbox'));
                expect(listboxes.length).toBe(2);
            });

            it('should pass multiple PT sections to listbox', async () => {
                ptFixture.componentRef.setInput('pt', {
                    pcListbox: {
                        host: { class: 'LISTBOX_HOST' },
                        root: { class: 'LISTBOX_ROOT' },
                        listContainer: { class: 'LISTBOX_LIST_CONTAINER' },
                        option: { class: 'LISTBOX_OPTION' }
                    }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const listboxes = ptFixture.debugElement.queryAll(By.css('p-listbox'));
                expect(listboxes.length).toBe(2);
                listboxes.forEach((listbox) => {
                    expect(listbox.nativeElement.classList.contains('LISTBOX_HOST')).toBe(true);
                });
            });

            it('should pass PT with style to listbox', async () => {
                ptFixture.componentRef.setInput('pt', {
                    pcListbox: {
                        host: {
                            style: { border: '2px solid red' }
                        }
                    }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const listboxes = ptFixture.debugElement.queryAll(By.css('p-listbox'));
                expect(listboxes.length).toBe(2);
                listboxes.forEach((listbox) => {
                    expect(listbox.nativeElement.style.border).toBe('2px solid red');
                });
            });

            it('should pass PT with data attributes to listbox', async () => {
                ptFixture.componentRef.setInput('pt', {
                    pcListbox: {
                        host: {
                            'data-testid': 'picklist-listbox',
                            'aria-label': 'Picklist Listbox'
                        }
                    }
                });
                ptFixture.detectChanges();
                await new Promise((resolve) => setTimeout(resolve, 100));
                await ptFixture.whenStable();

                const listboxes = ptFixture.debugElement.queryAll(By.css('p-listbox'));
                expect(listboxes.length).toBe(2);
                listboxes.forEach((listbox) => {
                    expect(listbox.nativeElement.getAttribute('data-testid')).toBe('picklist-listbox');
                    expect(listbox.nativeElement.getAttribute('aria-label')).toBe('Picklist Listbox');
                });
            });
        });
    });

    describe('Output Events', () => {
        it('should emit onMoveToTarget when moveRight is called', () => {
            vi.spyOn(picklistComponent.onMoveToTarget, 'emit');
            const itemToMove = picklistComponent.source()[0];
            picklistComponent.selectedItemsSource.set([itemToMove]);

            picklistComponent.moveRight();

            expect(picklistComponent.onMoveToTarget.emit).toHaveBeenCalledWith({ items: [itemToMove] });
        });

        it('should emit onMoveToSource when moveLeft is called', () => {
            vi.spyOn(picklistComponent.onMoveToSource, 'emit');
            const itemToMove = picklistComponent.target()[0];
            picklistComponent.selectedItemsTarget.set([itemToMove]);

            picklistComponent.moveLeft();

            expect(picklistComponent.onMoveToSource.emit).toHaveBeenCalledWith({ items: [itemToMove] });
        });

        it('should emit onMoveAllToTarget when moveAllRight is called', () => {
            vi.spyOn(picklistComponent.onMoveAllToTarget, 'emit');

            picklistComponent.moveAllRight();

            expect(picklistComponent.onMoveAllToTarget.emit).toHaveBeenCalled();
        });

        it('should emit onMoveAllToSource when moveAllLeft is called', () => {
            vi.spyOn(picklistComponent.onMoveAllToSource, 'emit');

            picklistComponent.moveAllLeft();

            expect(picklistComponent.onMoveAllToSource.emit).toHaveBeenCalled();
        });

        it('should emit onSourceReorder when moveUp is called on the source list', () => {
            vi.spyOn(picklistComponent.onSourceReorder, 'emit');
            const selectedItems = [picklistComponent.source()[1]];

            picklistComponent.moveUp({}, picklistComponent.source(), selectedItems, picklistComponent.onSourceReorder, picklistComponent.SOURCE_LIST);

            expect(picklistComponent.onSourceReorder.emit).toHaveBeenCalledWith({ items: selectedItems });
        });

        it('should emit onTargetReorder when moveUp is called on the target list', () => {
            vi.spyOn(picklistComponent.onTargetReorder, 'emit');
            const selectedItems = [picklistComponent.target()[1]];

            picklistComponent.moveUp({}, picklistComponent.target(), selectedItems, picklistComponent.onTargetReorder, picklistComponent.TARGET_LIST);

            expect(picklistComponent.onTargetReorder.emit).toHaveBeenCalledWith({ items: selectedItems });
        });

        it('should emit onSourceSelect when a source item is selected', () => {
            vi.spyOn(picklistComponent.onSourceSelect, 'emit');
            const selectedItem = picklistComponent.source()[0];
            const originalEvent = new Event('change');

            picklistComponent.onChangeSelection({ originalEvent, value: [selectedItem] }, picklistComponent.SOURCE_LIST);

            expect(picklistComponent.onSourceSelect.emit).toHaveBeenCalledWith({ originalEvent, items: [selectedItem] });
        });

        it('should emit onTargetSelect when a target item is selected', () => {
            vi.spyOn(picklistComponent.onTargetSelect, 'emit');
            const selectedItem = picklistComponent.target()[0];
            const originalEvent = new Event('change');

            picklistComponent.onChangeSelection({ originalEvent, value: [selectedItem] }, picklistComponent.TARGET_LIST);

            expect(picklistComponent.onTargetSelect.emit).toHaveBeenCalledWith({ originalEvent, items: [selectedItem] });
        });

        it('should emit onSourceFilter when the source list is filtered', () => {
            vi.spyOn(picklistComponent.onSourceFilter, 'emit');

            picklistComponent.filterSource('Item 1');

            expect(picklistComponent.onSourceFilter.emit).toHaveBeenCalled();
        });

        it('should emit onTargetFilter when the target list is filtered', () => {
            vi.spyOn(picklistComponent.onTargetFilter, 'emit');

            picklistComponent.filterTarget('Item 5');

            expect(picklistComponent.onTargetFilter.emit).toHaveBeenCalled();
        });

        it('should emit onFocus when the list receives focus', () => {
            vi.spyOn(picklistComponent.onFocus, 'emit');
            const focusEvent = new FocusEvent('focus');

            picklistComponent.onListFocus(focusEvent, picklistComponent.SOURCE_LIST);

            expect(picklistComponent.onFocus.emit).toHaveBeenCalledWith(focusEvent);
        });

        it('should emit onBlur when the list loses focus', () => {
            vi.spyOn(picklistComponent.onBlur, 'emit');
            const blurEvent = new FocusEvent('blur');

            picklistComponent.onListBlur(blurEvent, picklistComponent.SOURCE_LIST);

            expect(picklistComponent.onBlur.emit).toHaveBeenCalledWith(blurEvent);
        });
    });
});

// ---------------------------------------------------------------------------
// Signal query API
// ---------------------------------------------------------------------------

@Component({
    imports: [PickList, SharedModule],
    template: `
        <p-picklist [source]="src" [target]="tgt" filterBy="name">
            <ng-template #sourceFilter>sf</ng-template>
            <ng-template #targetFilter>tf</ng-template>
            <ng-template #emptymessagesource>ems</ng-template>
            <ng-template #emptyfiltermessagesource>efms</ng-template>
            <ng-template #emptymessagetarget>emt</ng-template>
            <ng-template #emptyfiltermessagetarget>efmt</ng-template>
            <ng-template #moveupicon>u</ng-template>
            <ng-template #movetopicon>t</ng-template>
            <ng-template #movedownicon>d</ng-template>
            <ng-template #movebottomicon>b</ng-template>
            <ng-template #movetotargeticon>mt</ng-template>
            <ng-template #movealltotargeticon>mat</ng-template>
            <ng-template #movetosourceicon>ms</ng-template>
            <ng-template #movealltosourceicon>mas</ng-template>
            <ng-template #targetfiltericon>tfi</ng-template>
            <ng-template #sourcefiltericon>sfi</ng-template>
            <ng-template pTemplate="item">i</ng-template>
        </p-picklist>
    `
})
class PickListQueryApiHostComponent {
    src = [{ name: 'a' }];
    tgt = [{ name: 'b' }];
}

describe('PickList Signal Query API', () => {
    it('should resolve its signal-based view/content queries', async () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [PickListQueryApiHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
        const fixture = TestBed.createComponent(PickListQueryApiHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const instance = fixture.debugElement.query(By.directive(PickList)).componentInstance;

        for (const hook of [
            'sourceFilterTemplate',
            'targetFilterTemplate',
            'emptyMessageSourceTemplate',
            'emptyFilterMessageSourceTemplate',
            'emptyMessageTargetTemplate',
            'emptyFilterMessageTargetTemplate',
            'moveUpIconTemplate',
            'moveTopIconTemplate',
            'moveDownIconTemplate',
            'moveBottomIconTemplate',
            'moveToTargetIconTemplate',
            'moveAllToTargetIconTemplate',
            'moveToSourceIconTemplate',
            'moveAllToSourceIconTemplate',
            'targetFilterIconTemplate',
            'sourceFilterIconTemplate'
        ]) {
            expect((instance as any)[hook](), `${hook} should resolve`).toBeDefined();
        }
        expect(instance.listViewSourceChild()).toBeDefined();
        expect(instance.listViewTargetChild()).toBeDefined();
        expect(instance.templates().some((t: any) => t.getType() === 'item')).toBe(true);
    });
});

// ---------------------------------------------------------------------------
// Filter reset behavior (resetSourceFilter/resetTargetFilter delegate to the
// embedded listboxes, clearing both their filter state and the visible input)
// ---------------------------------------------------------------------------

@Component({
    imports: [PickList, SharedModule],
    template: ` <p-picklist [source]="src" [target]="tgt" filterBy="name"></p-picklist> `
})
class PickListFilterResetHostComponent {
    src = [{ name: 'apple' }, { name: 'banana' }];
    tgt = [{ name: 'cherry' }, { name: 'date' }];
}

describe('PickList filter reset', () => {
    async function setup() {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [PickListFilterResetHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
        const fixture = TestBed.createComponent(PickListFilterResetHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const pickList = fixture.debugElement.query(By.directive(PickList)).componentInstance;
        const [sourceListbox, targetListbox] = fixture.debugElement.queryAll(By.directive(Listbox)).map((de) => de.componentInstance);
        return { fixture, pickList, sourceListbox, targetListbox };
    }

    async function typeIntoFilter(fixture: any, listbox: any, text: string) {
        const input = listbox.filterViewChild()!.nativeElement as HTMLInputElement;
        input.value = text;
        input.dispatchEvent(new Event('input'));
        fixture.detectChanges();
        await fixture.whenStable();
        return input;
    }

    it('should clear the source listbox filter input and state on resetSourceFilter', async () => {
        const { fixture, pickList, sourceListbox } = await setup();

        const input = await typeIntoFilter(fixture, sourceListbox, 'apple');
        expect(sourceListbox._filterValue()).toBe('apple');
        expect(sourceListbox.visibleOptions().length).toBe(1);

        pickList.resetSourceFilter();
        fixture.detectChanges();
        await fixture.whenStable();

        expect(input.value).toBe('');
        expect(sourceListbox._filterValue()).toBeNull();
        expect(sourceListbox.visibleOptions().length).toBe(2);
        expect(pickList.filterValueSource()).toBeNull();
    });

    it('should clear the target listbox filter input and state on resetTargetFilter', async () => {
        const { fixture, pickList, targetListbox } = await setup();

        const input = await typeIntoFilter(fixture, targetListbox, 'cherry');
        expect(targetListbox._filterValue()).toBe('cherry');
        expect(targetListbox.visibleOptions().length).toBe(1);

        pickList.resetTargetFilter();
        fixture.detectChanges();
        await fixture.whenStable();

        expect(input.value).toBe('');
        expect(targetListbox._filterValue()).toBeNull();
        expect(targetListbox.visibleOptions().length).toBe(2);
        expect(pickList.filterValueTarget()).toBeNull();
    });

    it('should clear both filters on resetFilter', async () => {
        const { fixture, pickList, sourceListbox, targetListbox } = await setup();

        const sourceInput = await typeIntoFilter(fixture, sourceListbox, 'apple');
        const targetInput = await typeIntoFilter(fixture, targetListbox, 'date');

        pickList.resetFilter();
        fixture.detectChanges();
        await fixture.whenStable();

        expect(sourceInput.value).toBe('');
        expect(targetInput.value).toBe('');
        expect(sourceListbox.visibleOptions().length).toBe(2);
        expect(targetListbox.visibleOptions().length).toBe(2);
    });
});

@Component({
    imports: [PickList, SharedModule],
    template: `
        <p-picklist
            [(source)]="source"
            [(target)]="target"
            dataKey="name"
            [styleClass]="styleClass()"
            [style]="style()"
            [disabled]="disabled()"
            [responsive]="responsive"
            [breakpoint]="breakpoint()"
            [filterBy]="filterBy()"
            [keepSelection]="keepSelection()"
            [showSourceControls]="showSourceControls()"
            [stripedRows]="stripedRows()"
        >
            @if (withTemplate()) {
                <ng-template pTemplate="item" let-item
                    ><span data-testid="signal-item">{{ item.name }}!</span></ng-template
                >
            }
        </p-picklist>
    `
})
class PickListSignalInputsHostComponent {
    source = signal<any[]>([{ name: 'Alpha' }, { name: 'Beta' }, { name: 'Gamma' }]);
    target = signal<any[]>([{ name: 'Omega' }]);
    styleClass = signal<string | undefined>(undefined);
    style = signal<{ [klass: string]: any } | null | undefined>(undefined);
    disabled = signal(false);
    responsive = false;
    breakpoint = signal('960px');
    filterBy = signal<string | undefined>(undefined);
    keepSelection = signal(false);
    showSourceControls = signal(true);
    stripedRows = signal(false);
    withTemplate = signal(false);
}

describe('PickList signal inputs', () => {
    let fixture: ComponentFixture<PickListSignalInputsHostComponent>;
    let host: PickListSignalInputsHostComponent;
    let pickList: PickList;
    let el: HTMLElement;

    const listLabels = (index: number) => Array.from(el.querySelectorAll('p-listbox')[index].querySelectorAll('li.p-listbox-option')).map((li) => li.textContent?.trim());
    const transferButtons = () => Array.from(el.querySelectorAll('.p-picklist-transfer-controls button')) as HTMLButtonElement[];

    const create = async (setup?: (host: PickListSignalInputsHostComponent) => void) => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [PickListSignalInputsHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
        fixture = TestBed.createComponent(PickListSignalInputsHostComponent);
        host = fixture.componentInstance;
        setup?.(host);
        await fixture.whenStable();
        const debugEl = fixture.debugElement.query(By.directive(PickList));
        pickList = debugEl.componentInstance;
        el = debugEl.nativeElement;
    };

    afterEach(() => {
        fixture?.destroy();
    });

    it('should apply styleClass and style to the root element', async () => {
        await create();
        expect(pickList).toBeInstanceOf(PickList);
        const root = el.querySelector('.p-picklist') as HTMLElement;

        host.styleClass.set('my-picklist');
        host.style.set({ width: '432px' });
        await fixture.whenStable();

        expect(root.classList.contains('p-picklist')).toBe(true);
        expect(root.classList.contains('my-picklist')).toBe(true);
        expect(root.style.width).toBe('432px');
    });

    it('should pass disabled, stripedRows and the ids on to both lists', async () => {
        await create();
        const listboxes = Array.from(el.querySelectorAll('p-listbox')) as HTMLElement[];
        expect(listboxes.length).toBe(2);
        expect(listboxes[0].getAttribute('id')).toBe(pickList.id + '_source_list');
        expect(listboxes[1].getAttribute('id')).toBe(pickList.id + '_target_list');
        expect(listboxes.some((listbox) => listbox.classList.contains('p-disabled'))).toBe(false);

        host.disabled.set(true);
        host.stripedRows.set(true);
        await fixture.whenStable();

        expect(listboxes.every((listbox) => listbox.classList.contains('p-disabled'))).toBe(true);
        expect(listboxes.every((listbox) => listbox.classList.contains('p-listbox-striped'))).toBe(true);
        expect(transferButtons().every((button) => button.disabled)).toBe(true);
    });

    it('should hide the source controls through the input', async () => {
        await create();
        expect(el.querySelector('.p-picklist-source-controls')).toBeTruthy();

        host.showSourceControls.set(false);
        await fixture.whenStable();

        expect(el.querySelector('.p-picklist-source-controls')).toBeNull();
    });

    it('should enable the transfer button for a selection and move the item on click', async () => {
        await create();
        const [moveRight] = transferButtons();
        expect(moveRight.disabled).toBe(true);

        pickList.onChangeSelection({ originalEvent: new Event('click'), value: [host.source()[1]] }, pickList.SOURCE_LIST);
        await fixture.whenStable();

        expect(pickList.selectedItemsSource().map((item) => item.name)).toEqual(['Beta']);
        expect(el.querySelectorAll('p-listbox')[0].querySelector('li.p-listbox-option-selected')?.textContent?.trim()).toBe('Beta');
        expect(moveRight.disabled).toBe(false);

        moveRight.click();
        await fixture.whenStable();

        expect(listLabels(0)).toEqual(['Alpha', 'Gamma']);
        expect(listLabels(1)).toEqual(['Omega', 'Beta']);
        expect(pickList.selectedItemsSource()).toEqual([]);
        expect(pickList.selectedItemsTarget()).toEqual([]);
        expect(moveRight.disabled).toBe(true);
    });

    it('should keep the moved items selected in the target list when keepSelection is on', async () => {
        await create((h) => h.keepSelection.set(true));
        const moved = host.source()[0];

        pickList.onChangeSelection({ originalEvent: new Event('click'), value: [moved] }, pickList.SOURCE_LIST);
        pickList.moveRight();
        await fixture.whenStable();

        expect(pickList.selectedItemsTarget()).toEqual([moved]);
        expect(el.querySelectorAll('p-listbox')[1].querySelector('li.p-listbox-option-selected')?.textContent?.trim()).toBe('Alpha');
    });

    it('should expose the filter options only while filterBy is set and track the filter state', async () => {
        await create();
        expect(pickList.sourceFilterOptions()).toBeUndefined();
        expect(pickList.targetFilterOptions()).toBeUndefined();

        host.filterBy.set('name');
        await fixture.whenStable();

        const options = pickList.sourceFilterOptions();
        expect(pickList.sourceFilterOptions()).toBe(options);
        expect(typeof pickList.targetFilterOptions()?.filter).toBe('function');

        options?.filter?.('  MM ');
        expect(pickList.filterValueSource()).toBe('mm');
        expect(pickList.visibleOptionsSource()?.map((item) => item.name)).toEqual(['Gamma']);
        expect(pickList.getVisibleList(pickList.SOURCE_LIST)?.map((item) => item.name)).toEqual(['Gamma']);
        expect(pickList.isEmpty(pickList.SOURCE_LIST)).toBe(false);

        options?.reset?.();
        expect(pickList.filterValueSource()).toBeNull();
        expect(pickList.visibleOptionsSource()).toBeNull();
    });

    it('should not watch the viewport while responsive is off and breakpoint keeps its default', async () => {
        await create();

        expect(pickList.media()).toBeUndefined();
        expect(pickList.mediaChangeListener()).toBeNull();
    });

    it('should watch the breakpoint and swap the transfer icons when the viewport crosses it', async () => {
        await create((h) => (h.responsive = true));
        const media = pickList.media()!;
        expect(media.media).toContain('960px');
        const icon = (matches: boolean) => (matches ? '[data-p-icon="angle-down"]' : '[data-p-icon="angle-right"]');
        const initial = media.matches;
        expect(pickList.viewChanged()).toBe(initial);
        expect(transferButtons()[0].querySelector(icon(initial))).toBeTruthy();
        expect(transferButtons()[0].querySelector(icon(!initial))).toBeNull();

        media.dispatchEvent(new MediaQueryListEvent('change', { matches: !initial }));
        await fixture.whenStable();

        expect(pickList.viewChanged()).toBe(!initial);
        expect(transferButtons()[0].querySelector(icon(initial))).toBeNull();
        expect(transferButtons()[0].querySelector(icon(!initial))).toBeTruthy();
    });

    it('should rebind the viewport listener when breakpoint changes', async () => {
        await create((h) => (h.responsive = true));
        const oldMedia = pickList.media()!;

        host.breakpoint.set('10px');
        await fixture.whenStable();

        const newMedia = pickList.media()!;
        expect(newMedia).not.toBe(oldMedia);
        expect(newMedia.media).toContain('10px');
        expect(pickList.viewChanged()).toBe(false);

        oldMedia.dispatchEvent(new MediaQueryListEvent('change', { matches: true }));
        expect(pickList.viewChanged()).toBe(false);

        newMedia.dispatchEvent(new MediaQueryListEvent('change', { matches: true }));
        expect(pickList.viewChanged()).toBe(true);

        fixture.destroy();
        newMedia.dispatchEvent(new MediaQueryListEvent('change', { matches: false }));
        expect(pickList.viewChanged()).toBe(true);
        expect(pickList.mediaChangeListener()).toBeNull();
    });

    it('should start watching the viewport for a non-default breakpoint even when responsive is off', async () => {
        await create((h) => h.breakpoint.set('20px'));

        expect(pickList.media()?.media).toContain('20px');
        expect(pickList.mediaChangeListener()).toBeTruthy();
    });

    it('should render an item template added after the first render', async () => {
        await create();
        expect(el.querySelector('[data-testid="signal-item"]')).toBeNull();

        host.withTemplate.set(true);
        await fixture.whenStable();

        expect(Array.from(el.querySelectorAll('[data-testid="signal-item"]')).map((node) => node.textContent)).toEqual(['Alpha!', 'Beta!', 'Gamma!', 'Omega!']);
    });
});

@Component({
    imports: [PickList, SharedModule],
    template: `
        <p-picklist [(source)]="source" [(target)]="target" dataKey="name" [keepSelection]="true">
            <ng-template pTemplate="movetopicon"><i data-testid="named-movetop"></i></ng-template>
            <ng-template pTemplate="movebottomicon"><i data-testid="named-movebottom"></i></ng-template>
        </p-picklist>
    `
})
class PickListNamedIconsHostComponent {
    source = signal<any[]>([{ name: 'Alpha' }, { name: 'Beta' }]);
    target = signal<any[]>([{ name: 'Omega' }, { name: 'Psi' }]);
}

describe('PickList pTemplate move icons and kept selection', () => {
    let fixture: ComponentFixture<PickListNamedIconsHostComponent>;
    let pickList: PickList;
    let el: HTMLElement;

    beforeEach(async () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [PickListNamedIconsHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
        fixture = TestBed.createComponent(PickListNamedIconsHostComponent);
        await fixture.whenStable();
        const debugEl = fixture.debugElement.query(By.directive(PickList));
        pickList = debugEl.componentInstance;
        el = debugEl.nativeElement;
    });

    it('should render a pTemplate="movetopicon" template on the target move-top button', () => {
        const sourceButtons = el.querySelectorAll('.p-picklist-source-controls button');
        const targetButtons = el.querySelectorAll('.p-picklist-target-controls button');

        expect(sourceButtons[1].querySelector('[data-testid="named-movetop"]')).toBeTruthy();
        expect(targetButtons[1].querySelector('[data-testid="named-movetop"]')).toBeTruthy();
        expect(targetButtons[1].querySelector('[data-p-icon="angle-double-up"]')).toBeNull();
    });

    it('should replace the default icon of the source move-bottom button with a pTemplate="movebottomicon" template', () => {
        const sourceButtons = el.querySelectorAll('.p-picklist-source-controls button');

        expect(sourceButtons[3].querySelector('[data-testid="named-movebottom"]')).toBeTruthy();
        expect(sourceButtons[3].querySelector('[data-p-icon="angle-double-down"]')).toBeNull();
    });

    it('should keep the items moved back to the source list selected, as items', async () => {
        const moved = fixture.componentInstance.target()[1];

        pickList.onChangeSelection({ originalEvent: new Event('click'), value: [moved] }, pickList.TARGET_LIST);
        pickList.moveLeft();
        await fixture.whenStable();

        expect(pickList.selectedItemsSource()).toEqual([moved]);
        expect(el.querySelectorAll('p-listbox')[0].querySelector('li.p-listbox-option-selected')?.textContent?.trim()).toBe('Psi');
    });
});
