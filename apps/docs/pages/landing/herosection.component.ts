import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, PLATFORM_ID, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ButtonModule } from '@openng/optimus-ui/button';
import { SelectButton } from '@openng/optimus-ui/selectbutton';
import { TableModule } from '@openng/optimus-ui/table';
import { Tag } from '@openng/optimus-ui/tag';
import { ToggleSwitch } from '@openng/optimus-ui/toggleswitch';
import { TooltipModule } from '@openng/optimus-ui/tooltip';

interface Order {
    id: string;
    customer: string;
    status: string;
    severity: 'success' | 'warn' | 'info';
    notify: boolean;
}

interface PrimaryOption {
    label: string;
    /** null keeps the primary color of the current docs theme. */
    color: string | null;
}

@Component({
    selector: 'hero-section',
    standalone: true,
    imports: [RouterModule, FormsModule, ButtonModule, SelectButton, TableModule, Tag, ToggleSwitch, TooltipModule],
    template: `
        <section class="lp-wrap lp-hero">
            <div class="lp-hero-copy">
                <div class="lp-tag lp-hero-tags">
                    <span>Free and open source</span>
                    <span aria-hidden="true">/</span>
                    <span>Angular 22</span>
                    <span aria-hidden="true">/</span>
                    <span>Run by its community</span>
                </div>
                <h1>The open source UI library for Angular, <span class="lp-mark">ready for AI</span>.</h1>
                <p class="lp-hero-lead">80+ accessible components you can style to match your brand. Free under the MIT license and up to date with Angular 22. It started as a fork of PrimeNG v21 and keeps moving with every Angular release.</p>
                <div class="lp-actions">
                    <a [routerLink]="'/installation'" class="lp-btn lp-btn-primary">
                        <span>Get started</span>
                        <i class="pi pi-arrow-right" aria-hidden="true"></i>
                    </a>
                    <a href="#migrate" class="lp-btn">Migrate from PrimeNG</a>
                </div>
                <div class="lp-install">
                    <span class="lp-install-prompt" aria-hidden="true">$</span>
                    <code>{{ installCommand }}</code>
                    <p-button
                        [icon]="commandCopied() ? 'pi pi-check' : 'pi pi-copy'"
                        (onClick)="copyInstallCommand()"
                        [pTooltip]="commandCopied() ? 'Copied!' : 'Copy to Clipboard'"
                        tooltipPosition="bottom"
                        aria-label="Copy install command"
                        text
                        rounded
                        severity="secondary"
                    />
                </div>
            </div>

            <div class="lp-specimen">
                <div class="lp-tag lp-specimen-caption">
                    <span>What it looks like</span>
                    <span>Aura theme</span>
                </div>
                <div class="lp-shadowed lp-specimen-card" [style]="primaryTokens()">
                    <div class="lp-specimen-row">
                        <div class="lp-specimen-group">
                            <span class="lp-tag lp-tag-code" aria-hidden="true">&lt;p-selectbutton&gt;</span>
                            <p-selectbutton [(ngModel)]="period" [options]="periods" [allowEmpty]="false" aria-label="Period" />
                        </div>
                        <div class="lp-specimen-group lp-specimen-group-end">
                            <span class="lp-tag lp-tag-code" aria-hidden="true">&lt;p-button&gt;</span>
                            <div class="lp-specimen-buttons">
                                <p-button label="Export" outlined />
                                <p-button label="New order" />
                            </div>
                        </div>
                    </div>
                    <div class="lp-specimen-group">
                        <span class="lp-tag lp-tag-code" aria-hidden="true">&lt;p-table&gt; · &lt;p-tag&gt; · &lt;p-toggleswitch&gt;</span>
                        <div class="lp-specimen-table">
                            <p-table [value]="orders" [tableStyle]="{ 'min-width': '26rem' }">
                                <ng-template #header>
                                    <tr>
                                        <th>Order</th>
                                        <th>Customer</th>
                                        <th>Status</th>
                                        <th>Notify</th>
                                    </tr>
                                </ng-template>
                                <ng-template #body let-order>
                                    <tr>
                                        <td class="lp-mono">{{ order.id }}</td>
                                        <td>{{ order.customer }}</td>
                                        <td><p-tag [value]="order.status" [severity]="order.severity" /></td>
                                        <td><p-toggleswitch [(ngModel)]="order.notify" [ariaLabel]="'Notify ' + order.customer" /></td>
                                    </tr>
                                </ng-template>
                            </p-table>
                        </div>
                    </div>
                    <div class="lp-specimen-footer">
                        <div>
                            <strong>Change the main color</strong>
                            <span>Pick one. Every component follows.</span>
                        </div>
                        <div class="lp-swatches">
                            @for (option of primaryOptions; track option.label) {
                                <button
                                    type="button"
                                    class="lp-swatch"
                                    [class.lp-swatch-active]="primary() === option.color"
                                    [style.background]="option.color ?? 'var(--p-primary-color)'"
                                    [attr.aria-label]="option.label"
                                    [attr.aria-pressed]="primary() === option.color"
                                    (click)="primary.set(option.color)"
                                ></button>
                            }
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section class="lp-facts" aria-label="Optimus UI at a glance">
            <div class="lp-wrap lp-facts-grid">
                <div class="lp-fact">
                    <strong>80+</strong>
                    <span>ready-made components</span>
                </div>
                <div class="lp-fact">
                    <strong>MIT</strong>
                    <span>free to use, with no paid tier</span>
                </div>
                <div class="lp-fact">
                    <strong>v22</strong>
                    <span>works with the latest Angular</span>
                </div>
            </div>
        </section>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class HeroSectionComponent {
    private readonly platformId = inject(PLATFORM_ID);

    readonly installCommand = 'ng add @openng/optimus-ui';

    readonly commandCopied = signal(false);

    readonly periods = ['Week', 'Month', 'Year'];

    period = 'Month';

    readonly orders: Order[] = [
        { id: '#4821', customer: 'Amélie Roux', status: 'Shipped', severity: 'success', notify: true },
        { id: '#4820', customer: 'Tomás Ferreira', status: 'Pending', severity: 'warn', notify: false },
        { id: '#4819', customer: 'Ingrid Solberg', status: 'Review', severity: 'info', notify: true }
    ];

    readonly primaryOptions: PrimaryOption[] = [
        { label: 'Theme primary color', color: null },
        { label: 'Emerald primary color', color: '#047857' },
        { label: 'Indigo primary color', color: '#4f46e5' },
        { label: 'Rose primary color', color: '#be123c' },
        { label: 'Amber primary color', color: '#b45309' }
    ];

    readonly primary = signal<string | null>(null);

    /**
     * Overrides the primary-driven design tokens of the components inside the specimen card only,
     * so the rest of the page (and the visitor's stored theme) stays untouched.
     */
    readonly primaryTokens = computed<Record<string, string> | null>(() => {
        const color = this.primary();

        if (!color) {
            return null;
        }

        const hover = `color-mix(in srgb, ${color}, #000000 15%)`;
        const soft = `color-mix(in srgb, ${color}, transparent 90%)`;

        return {
            '--p-button-primary-background': color,
            '--p-button-primary-border-color': color,
            '--p-button-primary-color': '#ffffff',
            '--p-button-primary-hover-background': hover,
            '--p-button-primary-hover-border-color': hover,
            '--p-button-primary-hover-color': '#ffffff',
            '--p-button-primary-active-background': hover,
            '--p-button-primary-active-border-color': hover,
            '--p-button-primary-active-color': '#ffffff',
            '--p-button-outlined-primary-color': color,
            '--p-button-outlined-primary-border-color': color,
            '--p-button-outlined-primary-hover-background': soft,
            '--p-button-outlined-primary-active-background': soft,
            '--p-toggleswitch-checked-background': color,
            '--p-toggleswitch-checked-hover-background': hover,
            '--p-toggleswitch-handle-checked-background': '#ffffff',
            '--p-toggleswitch-handle-checked-hover-background': '#ffffff'
        };
    });

    copyInstallCommand(): void {
        if (!isPlatformBrowser(this.platformId) || !navigator?.clipboard?.writeText) {
            return;
        }

        navigator.clipboard
            .writeText(this.installCommand)
            .then(() => {
                this.commandCopied.set(true);
                setTimeout(() => this.commandCopied.set(false), 2000);
            })
            .catch(() => {
                // Clipboard may be blocked (permissions/insecure context). Ignore to avoid unhandled rejections.
            });
    }
}
