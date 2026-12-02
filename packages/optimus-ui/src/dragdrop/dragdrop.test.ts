import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Draggable, Droppable } from './dragdrop';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Draggable, Droppable],
    template: `
        <div class="drag" [pDraggable]="dragScope()" [dragEffect]="dragEffect()" [dragHandle]="dragHandle()" [pDraggableDisabled]="dragDisabled()" (onDragStart)="events.push('start')" (onDrag)="events.push('drag')" (onDragEnd)="events.push('end')">
            <span class="handle">Handle</span>
            <span class="body">Body</span>
        </div>
        <div class="drop" [pDroppable]="dropScope()" [dropEffect]="dropEffect()" [pDroppableDisabled]="dropDisabled()" (onDragEnter)="events.push('enter')" (onDragLeave)="events.push('leave')" (onDrop)="events.push('drop')">
            <span class="inner">Inner</span>
        </div>
    `
})
class TestDragDropComponent {
    dragScope = signal<string | undefined>('items');
    dragEffect = signal<'copy' | 'move' | undefined>(undefined);
    dragHandle = signal<string | undefined>(undefined);
    dragDisabled = signal(false);
    dropScope = signal<string | string[] | undefined>('items');
    dropEffect = signal<'copy' | 'move' | undefined>(undefined);
    dropDisabled = signal(false);
    events: string[] = [];
}

describe('DragDrop', () => {
    let fixture: ComponentFixture<TestDragDropComponent>;
    let host: TestDragDropComponent;
    let dragEl: HTMLElement;
    let dropEl: HTMLElement;
    let draggable: Draggable;
    let droppable: Droppable;

    const render = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
    };

    const dragEvent = (type: string, init: DragEventInit = {}) => new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: new DataTransfer(), ...init });

    // Browsers ignore writes to the effects of a DataTransfer that belongs to a synthetic event.
    const dragEventWithWritableEffects = (type: string) => {
        const event = dragEvent(type);
        const dataTransfer = { effectAllowed: 'none', dropEffect: 'none', setData: vi.fn(), getData: vi.fn() };

        Object.defineProperty(event, 'dataTransfer', { value: dataTransfer });

        return { event, dataTransfer };
    };

    beforeEach(async () => {
        TestBed.configureTestingModule({
            imports: [TestDragDropComponent],
            providers: [provideZonelessChangeDetection()]
        });

        fixture = TestBed.createComponent(TestDragDropComponent);
        host = fixture.componentInstance;
        await render();

        dragEl = fixture.nativeElement.querySelector('.drag');
        dropEl = fixture.nativeElement.querySelector('.drop');
        draggable = fixture.debugElement.query(By.directive(Draggable)).injector.get(Draggable);
        droppable = fixture.debugElement.query(By.directive(Droppable)).injector.get(Droppable);
    });

    describe('Draggable', () => {
        it('should read its inputs', async () => {
            host.dragEffect.set('move');
            host.dragHandle.set('.handle');
            await render();

            expect(draggable.scope()).toBe('items');
            expect(draggable.dragEffect()).toBe('move');
            expect(draggable.dragHandle()).toBe('.handle');
            expect(draggable.pDraggableDisabled()).toBe(false);
        });

        it('should make the element draggable and listen to the mouse', () => {
            expect(dragEl.draggable).toBe(true);
            expect(draggable.mouseDownListener()).toBeTruthy();
            expect(draggable.mouseUpListener()).toBeTruthy();
        });

        it('should stop listening to the mouse when disabled and listen again when enabled', async () => {
            host.dragDisabled.set(true);
            await render();

            expect(draggable.mouseDownListener()).toBeNull();
            expect(draggable.mouseUpListener()).toBeNull();

            host.dragDisabled.set(false);
            await render();

            expect(draggable.mouseDownListener()).toBeTruthy();
            expect(draggable.mouseUpListener()).toBeTruthy();
        });

        it('should start dragging with its scope and effect', async () => {
            host.dragEffect.set('move');
            await render();

            const { event, dataTransfer } = dragEventWithWritableEffects('dragstart');
            dragEl.dispatchEvent(event);

            expect(event.defaultPrevented).toBe(false);
            expect(dataTransfer.setData).toHaveBeenCalledWith('text', 'items');
            expect(dataTransfer.effectAllowed).toBe('move');
            expect(host.events).toEqual(['start']);
            expect(draggable.dragListener()).toBeTruthy();
        });

        it('should emit onDrag while dragging and onDragEnd when the drag ends', () => {
            dragEl.dispatchEvent(dragEvent('dragstart'));
            dragEl.dispatchEvent(dragEvent('drag'));
            dragEl.dispatchEvent(dragEvent('dragend'));

            expect(host.events).toEqual(['start', 'drag', 'end']);
            expect(draggable.dragListener()).toBeNull();
        });

        it('should prevent dragging when disabled', async () => {
            host.dragDisabled.set(true);
            await render();

            const event = dragEvent('dragstart');
            dragEl.dispatchEvent(event);

            expect(event.defaultPrevented).toBe(true);
            expect(host.events).toEqual([]);
        });

        it('should only allow dragging from the drag handle', async () => {
            host.dragHandle.set('.handle');
            await render();

            fixture.nativeElement.querySelector('.body').dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
            const fromBody = dragEvent('dragstart');
            dragEl.dispatchEvent(fromBody);

            expect(fromBody.defaultPrevented).toBe(true);

            fixture.nativeElement.querySelector('.handle').dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
            const fromHandle = dragEvent('dragstart');
            dragEl.dispatchEvent(fromHandle);

            expect(fromHandle.defaultPrevented).toBe(false);
            expect(host.events).toEqual(['start']);
        });

        it('should forget the handle on mouseup', () => {
            dragEl.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
            expect(draggable.handle()).toBe(dragEl);

            dragEl.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
            expect(draggable.handle()).toBeNull();
        });

        it('should remove its listeners on destroy', () => {
            dragEl.dispatchEvent(dragEvent('dragstart'));

            fixture.destroy();

            expect(draggable.dragListener()).toBeNull();
            expect(draggable.mouseDownListener()).toBeNull();
            expect(draggable.mouseUpListener()).toBeNull();
        });
    });

    describe('Droppable', () => {
        const dragEventWithScope = (type: string, scope: string) => {
            const dataTransfer = new DataTransfer();
            dataTransfer.setData('text', scope);

            return dragEvent(type, { dataTransfer });
        };

        it('should read its inputs', async () => {
            host.dropEffect.set('copy');
            await render();

            expect(droppable.scope()).toBe('items');
            expect(droppable.dropEffect()).toBe('copy');
            expect(droppable.pDroppableDisabled()).toBe(false);
        });

        it('should allow dragging over the element', () => {
            const event = dragEvent('dragover');
            dropEl.dispatchEvent(event);

            expect(droppable.dragOverListener()).toBeTruthy();
            expect(event.defaultPrevented).toBe(true);
        });

        it('should stop allowing drag over when disabled and allow it again when enabled', async () => {
            host.dropDisabled.set(true);
            await render();

            const event = dragEvent('dragover');
            dropEl.dispatchEvent(event);

            expect(droppable.dragOverListener()).toBeNull();
            expect(event.defaultPrevented).toBe(false);

            host.dropDisabled.set(false);
            await render();

            expect(droppable.dragOverListener()).toBeTruthy();
        });

        it('should mark the element and set the drop effect on drag enter', async () => {
            host.dropEffect.set('copy');
            await render();

            const { event, dataTransfer } = dragEventWithWritableEffects('dragenter');
            dropEl.dispatchEvent(event);

            expect(dropEl.classList.contains('p-draggable-enter')).toBe(true);
            expect(dataTransfer.dropEffect).toBe('copy');
            expect(host.events).toEqual(['enter']);
        });

        it('should unmark the element on drag leave, unless the pointer moves to a child', () => {
            dropEl.dispatchEvent(dragEvent('dragenter'));

            dropEl.dispatchEvent(dragEvent('dragleave', { relatedTarget: dropEl.querySelector('.inner') }));
            expect(dropEl.classList.contains('p-draggable-enter')).toBe(true);

            dropEl.dispatchEvent(dragEvent('dragleave', { relatedTarget: document.body }));
            expect(dropEl.classList.contains('p-draggable-enter')).toBe(false);
            expect(host.events).toEqual(['enter', 'leave']);
        });

        it('should accept a drop from a matching scope', () => {
            dropEl.dispatchEvent(dragEvent('dragenter'));
            dropEl.dispatchEvent(dragEventWithScope('drop', 'items'));

            expect(host.events).toEqual(['enter', 'drop']);
            expect(dropEl.classList.contains('p-draggable-enter')).toBe(false);
        });

        it('should ignore a drop from another scope', () => {
            dropEl.dispatchEvent(dragEventWithScope('drop', 'other'));

            expect(host.events).toEqual([]);
        });

        it('should accept a drop from any scope of a scope list', async () => {
            host.dropScope.set(['first', 'second']);
            await render();

            dropEl.dispatchEvent(dragEventWithScope('drop', 'second'));
            dropEl.dispatchEvent(dragEventWithScope('drop', 'third'));

            expect(host.events).toEqual(['drop']);
        });

        it('should remove its listener on destroy', () => {
            fixture.destroy();

            expect(droppable.dragOverListener()).toBeNull();
        });
    });
});
