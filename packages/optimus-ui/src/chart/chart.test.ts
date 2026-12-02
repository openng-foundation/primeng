import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { UIChart } from './chart';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [UIChart],
    template: `<p-chart [type]="type()" [data]="data()" [options]="options()" [width]="width()" [height]="height()" [responsive]="responsive()" [ariaLabel]="ariaLabel()" [ariaLabelledBy]="ariaLabelledBy()" (onDataSelect)="onDataSelect($event)" />`
})
class TestChartComponent {
    type = signal<'bar' | 'line'>('bar');
    data = signal<any>({ labels: ['A', 'B'], datasets: [{ label: 'First', data: [1, 2] }] });
    options = signal<any>({ animation: false });
    width = signal<string | undefined>(undefined);
    height = signal<string | undefined>(undefined);
    responsive = signal(true);
    ariaLabel = signal<string | undefined>(undefined);
    ariaLabelledBy = signal<string | undefined>(undefined);
    selected: any;

    onDataSelect(event: any) {
        this.selected = event;
    }
}

describe('Chart', () => {
    let fixture: ComponentFixture<TestChartComponent>;
    let component: TestChartComponent;
    let chart: UIChart;
    let canvas: HTMLCanvasElement;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestChartComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestChartComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        await fixture.whenStable();

        chart = fixture.debugElement.query(By.directive(UIChart)).componentInstance;
        canvas = fixture.nativeElement.querySelector('canvas');
    });

    describe('Initialization', () => {
        it('should create the chart after the first render', () => {
            expect(chart.chart()).toBeTruthy();
            expect(chart.chart().config.type).toBe('bar');
            expect(chart.chart().canvas).toBe(canvas);
        });

        it('should have default input values', () => {
            const defaultFixture = TestBed.createComponent(UIChart);
            const defaultChart = defaultFixture.componentInstance;

            expect(defaultChart.type()).toBeUndefined();
            expect(defaultChart.plugins()).toEqual([]);
            expect(defaultChart.width()).toBeUndefined();
            expect(defaultChart.height()).toBeUndefined();
            expect(defaultChart.responsive()).toBe(true);
            expect(defaultChart.ariaLabel()).toBeUndefined();
            expect(defaultChart.ariaLabelledBy()).toBeUndefined();
            expect(defaultChart.data()).toBeUndefined();
            expect(defaultChart.options()).toEqual({});
        });

        it('should pass the data and the options to the chart', () => {
            expect(chart.chart().data.labels).toEqual(['A', 'B']);
            expect(chart.chart().options.responsive).toBe(true);
        });
    });

    describe('Inputs', () => {
        it('should render the aria attributes on the canvas', async () => {
            component.ariaLabel.set('Sales');
            component.ariaLabelledBy.set('title');
            fixture.detectChanges();
            await fixture.whenStable();

            expect(canvas.getAttribute('aria-label')).toBe('Sales');
            expect(canvas.getAttribute('aria-labelledby')).toBe('title');
        });

        it('should set the size of the root when a width and a height are given', async () => {
            component.width.set('300px');
            component.height.set('200px');
            fixture.detectChanges();
            await fixture.whenStable();

            const root = fixture.debugElement.query(By.directive(UIChart)).nativeElement as HTMLElement;

            expect(root.style.width).toBe('300px');
            expect(root.style.height).toBe('200px');
        });

        it('should recreate the chart when the data changes', async () => {
            const previous = chart.chart();

            component.data.set({ labels: ['C'], datasets: [{ label: 'Second', data: [3] }] });
            fixture.detectChanges();
            await fixture.whenStable();

            expect(chart.chart()).not.toBe(previous);
            expect(chart.chart().data.labels).toEqual(['C']);
        });

        it('should recreate the chart when the options change', async () => {
            const previous = chart.chart();

            component.options.set({ animation: false, indexAxis: 'y' });
            fixture.detectChanges();
            await fixture.whenStable();

            expect(chart.chart()).not.toBe(previous);
            expect(chart.chart().options.indexAxis).toBe('y');
        });

        it('should keep the chart when an input other than data and options changes', async () => {
            const previous = chart.chart();

            component.type.set('line');
            component.ariaLabel.set('Sales');
            fixture.detectChanges();
            await fixture.whenStable();

            expect(chart.chart()).toBe(previous);
        });
    });

    describe('Methods', () => {
        it('should return the canvas', () => {
            expect(chart.getCanvas()).toBe(canvas);
        });

        it('should update the chart on refresh', () => {
            const update = vi.spyOn(chart.chart(), 'update');

            chart.refresh();

            expect(update).toHaveBeenCalled();
        });

        it('should recreate the chart on reinit', () => {
            const previous = chart.chart();

            chart.reinit();

            expect(chart.chart()).not.toBe(previous);
        });

        it('should emit onDataSelect when an element of the chart is clicked', () => {
            const element = [{ index: 0 }];
            const dataset = [{ datasetIndex: 0 }];

            vi.spyOn(chart.chart(), 'getElementsAtEventForMode').mockImplementation((_event: any, mode: any) => (mode === 'nearest' ? element : dataset) as any);

            const event = new MouseEvent('click');
            canvas.dispatchEvent(event);

            expect(component.selected).toEqual({ originalEvent: event, element: element[0], dataset });
        });
    });

    describe('Destroy', () => {
        it('should destroy the chart', () => {
            const instance = chart.chart();
            const destroy = vi.spyOn(instance, 'destroy');

            fixture.destroy();

            expect(destroy).toHaveBeenCalled();
            expect(chart.chart()).toBeNull();
        });
    });
});
