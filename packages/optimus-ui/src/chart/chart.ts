import { isPlatformBrowser } from '@angular/common';
import { afterEveryRender, afterNextRender, booleanAttribute, ChangeDetectionStrategy, Component, effect, ElementRef, inject, input, NgModule, NgZone, signal, untracked, ViewEncapsulation, output } from '@angular/core';
import Chart from 'chart.js/auto';
import { SharedModule } from '@openng/optimus-ui/api';
import { BaseComponent } from '@openng/optimus-ui/basecomponent';
import { ChartStyle } from './style/chartstyle';
import { Bind, BindModule } from '@openng/optimus-ui/bind';
import type { ChartPassThrough } from '@openng/optimus-ui/types/chart';

/**
 * Chart groups a collection of contents in tabs.
 * @group Components
 */
@Component({
    selector: 'p-chart',
    imports: [SharedModule, BindModule],
    template: `
        <canvas
            role="img"
            [attr.aria-label]="ariaLabel()"
            [attr.aria-labelledby]="ariaLabelledBy()"
            [attr.width]="responsive() && !width() ? null : width()"
            [attr.height]="responsive() && !height() ? null : height()"
            (click)="onCanvasClick($event)"
            [pBind]="ptm('canvas')"
        ></canvas>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[style]': "sx('root')"
    },
    providers: [ChartStyle],
    hostDirectives: [Bind]
})
export class UIChart extends BaseComponent<ChartPassThrough> {
    el = inject(ElementRef);
    private zone = inject(NgZone);

    componentName = 'Chart';

    bindDirectiveInstance = inject(Bind, { self: true });

    constructor() {
        super();

        afterEveryRender(() => {
            this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
        });

        effect(() => {
            this.data();
            this.options();

            untracked(() => this.reinit());
        });

        afterNextRender(() => {
            this.initChart();
        });
    }

    /**
     * Type of the chart.
     * @group Props
     */
    readonly type = input<'bar' | 'line' | 'scatter' | 'bubble' | 'pie' | 'doughnut' | 'polarArea' | 'radar' | undefined>(undefined);
    /**
     * Array of per-chart plugins to customize the chart behaviour.
     * @group Props
     */
    readonly plugins = input<any[]>([]);
    /**
     * Width of the chart.
     * @group Props
     */
    readonly width = input<string | undefined>(undefined);
    /**
     * Height of the chart.
     * @group Props
     */
    readonly height = input<string | undefined>(undefined);
    /**
     * Whether the chart is redrawn on screen size change.
     * @group Props
     */
    readonly responsive = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Used to define a string that autocomplete attribute the current element.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>(undefined);
    /**
     * Establishes relationships between the component and label(s) where its value should be one or more element IDs.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>(undefined);
    /**
     * Data to display.
     * @group Props
     */
    readonly data = input<any>(undefined);
    /**
     * Options to customize the chart.
     * @group Props
     */
    readonly options = input<any>({});
    /**
     * Callback to execute when an element on chart is clicked.
     * @group Emits
     */
    readonly onDataSelect = output<any>();

    chart = signal<any>(undefined);

    _componentStyle = inject(ChartStyle);

    onCanvasClick(event: Event) {
        if (this.chart()) {
            const element = this.chart().getElementsAtEventForMode(event, 'nearest', { intersect: true }, false);
            const dataset = this.chart().getElementsAtEventForMode(event, 'dataset', { intersect: true }, false);

            if (element && element[0] && dataset) {
                this.onDataSelect.emit({ originalEvent: event, element: element[0], dataset: dataset });
            }
        }
    }

    initChart() {
        if (isPlatformBrowser(this.platformId)) {
            let opts = this.options() || {};
            opts.responsive = this.responsive();

            // allows chart to resize in responsive mode
            if (opts.responsive && (this.height() || this.width())) {
                opts.maintainAspectRatio = false;
            }

            this.zone.runOutsideAngular(() => {
                const chart = new Chart(this.el.nativeElement.children[0], {
                    type: this.type(),
                    data: this.data(),
                    options: this.options(),
                    plugins: this.plugins()
                });

                this.chart.set(chart);
            });
        }
    }

    getCanvas() {
        return this.el.nativeElement.children[0];
    }

    getBase64Image() {
        return this.chart().toBase64Image();
    }

    generateLegend() {
        if (this.chart()) {
            return this.chart().generateLegend();
        }
    }

    refresh() {
        if (this.chart()) {
            this.chart().update();
        }
    }

    reinit() {
        if (this.chart()) {
            this.chart().destroy();
            this.initChart();
        }
    }

    onDestroy() {
        if (this.chart()) {
            this.chart().destroy();
            this.chart.set(null);
        }
    }
}

@NgModule({
    imports: [UIChart, SharedModule],
    exports: [UIChart, SharedModule]
})
export class ChartModule {}
