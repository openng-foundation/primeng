import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { MenuItem } from '@openng/optimus-ui/api';
import { Steps } from './steps';

@Component({
    imports: [Steps],
    template: ` <p-steps [model]="model" [readonly]="false"></p-steps> `
})
class StepsQueryApiHostComponent {
    model = [{ label: 'One' }, { label: 'Two' }];
}

describe('Steps Signal Query API', () => {
    it('should resolve the list viewChild after render', async () => {
        TestBed.configureTestingModule({
            imports: [StepsQueryApiHostComponent],
            providers: [provideRouter([]), provideZonelessChangeDetection(), provideNoopAnimations()]
        });
        const fixture = TestBed.createComponent(StepsQueryApiHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();

        const instance = fixture.debugElement.query(By.directive(Steps)).componentInstance;
        expect(instance.listViewChild().nativeElement).toBeDefined();
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Steps],
    template: `<p-steps [model]="model()" [activeIndex]="activeIndex()" [readonly]="readonly()" [style]="style()" [styleClass]="styleClass()" [exact]="exact()" (activeIndexChange)="onActiveIndexChange($event)" />`
})
class StepsInputsHostComponent {
    model = signal<MenuItem[] | undefined>([{ label: 'One' }, { label: 'Two' }, { label: 'Three' }]);
    activeIndex = signal(0);
    readonly = signal(true);
    style = signal<{ [klass: string]: any } | null | undefined>(undefined);
    styleClass = signal<string | undefined>(undefined);
    exact = signal(true);
    changes: number[] = [];

    onActiveIndexChange(index: number) {
        this.changes.push(index);
    }
}

describe('Steps Signal Inputs', () => {
    let fixture: ComponentFixture<StepsInputsHostComponent>;
    let host: StepsInputsHostComponent;
    let steps: Steps;

    const nav = () => fixture.nativeElement.querySelector('nav') as HTMLElement;
    const items = () => Array.from(fixture.nativeElement.querySelectorAll('li[data-pc-section="menuitem"]')) as HTMLElement[];
    const links = () => items().map((item) => item.querySelector('a') as HTMLAnchorElement);

    const render = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
    };

    beforeEach(async () => {
        TestBed.configureTestingModule({
            imports: [StepsInputsHostComponent],
            providers: [provideRouter([]), provideZonelessChangeDetection(), provideNoopAnimations()]
        });

        fixture = TestBed.createComponent(StepsInputsHostComponent);
        host = fixture.componentInstance;
        await render();

        steps = fixture.debugElement.query(By.directive(Steps)).componentInstance;
    });

    it('should have default input values', () => {
        const defaultSteps = TestBed.createComponent(Steps).componentInstance;

        expect(defaultSteps.activeIndex()).toBe(0);
        expect(defaultSteps.model()).toBeUndefined();
        expect(defaultSteps.readonly()).toBe(true);
        expect(defaultSteps.style()).toBeUndefined();
        expect(defaultSteps.styleClass()).toBeUndefined();
        expect(defaultSteps.exact()).toBe(true);
    });

    it('should render the items of the model and follow its changes', async () => {
        expect(items().map((item) => item.querySelector('.p-steps-item-label')?.textContent)).toEqual(['One', 'Two', 'Three']);

        host.model.set([{ label: 'Only' }]);
        await render();

        expect(steps.model()).toEqual([{ label: 'Only' }]);
        expect(items().length).toBe(1);
    });

    it('should mark the active item and follow activeIndex', async () => {
        expect(items()[0].getAttribute('aria-current')).toBe('step');
        expect(items()[0].classList.contains('p-steps-item-active')).toBe(true);

        host.activeIndex.set(2);
        await render();

        expect(steps.activeIndex()).toBe(2);
        expect(items()[0].hasAttribute('aria-current')).toBe(false);
        expect(items()[2].getAttribute('aria-current')).toBe('step');
        expect(links()[2].getAttribute('tabindex')).toBe('0');
        expect(links()[0].getAttribute('tabindex')).toBe('-1');
    });

    it('should coerce a string activeIndex to a number', async () => {
        const stepsFixture = TestBed.createComponent(Steps);
        stepsFixture.componentRef.setInput('activeIndex', '1');

        expect(stepsFixture.componentInstance.activeIndex()).toBe(1);
    });

    it('should toggle the readonly state of the root', async () => {
        expect(nav().classList.contains('p-readonly')).toBe(true);

        host.readonly.set(false);
        await render();

        expect(steps.readonly()).toBe(false);
        expect(nav().classList.contains('p-readonly')).toBe(false);
    });

    it('should not emit activeIndexChange while readonly', () => {
        links()[1].click();

        expect(host.changes).toEqual([]);
    });

    it('should emit activeIndexChange and run the command of the item when it is not readonly', async () => {
        const command = vi.fn();

        host.readonly.set(false);
        host.model.set([{ label: 'One' }, { label: 'Two', command }]);
        await render();

        links()[1].click();

        expect(host.changes).toEqual([1]);
        expect(command).toHaveBeenCalledWith(expect.objectContaining({ index: 1 }));
    });

    it('should apply the style and the style class to the root', async () => {
        host.style.set({ width: '300px' });
        host.styleClass.set('custom-steps');
        await render();

        expect(nav().style.width).toBe('300px');
        expect(nav().classList.contains('custom-steps')).toBe(true);
    });

    it('should stop listening to the router on destroy', () => {
        expect(steps.subscription.closed).toBe(false);

        fixture.destroy();

        expect(steps.subscription.closed).toBe(true);
    });
});
