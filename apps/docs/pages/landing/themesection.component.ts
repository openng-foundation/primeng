import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ButtonModule } from '@openng/optimus-ui/button';

@Component({
    selector: 'theme-section',
    standalone: true,
    imports: [RouterModule, ButtonModule],
    template: `
        <section id="theming" class="lp-wrap lp-section">
            <div class="lp-head">
                <span class="lp-tag">Theming</span>
                <h2 class="lp-h2">Make it look like <span class="lp-mark">your product</span>.</h2>
                <p class="lp-lead">Start from a ready-made theme and adjust it, or remove our styles and bring your own. Both ways use the same components.</p>
            </div>
            <div class="lp-grid">
                <article class="lp-panel">
                    <h3 class="lp-h3">Pick a theme, then tune it</h3>
                    <p class="lp-body">Four themes are included. Change colors, spacing and corner radius with design tokens. Light and dark mode come with every theme.</p>
                    <ul class="lp-chips" aria-label="Included themes">
                        <li>Aura</li>
                        <li>Material</li>
                        <li>Lara</li>
                        <li>Nora</li>
                    </ul>
                    <div class="lp-dots">
                        <i style="background: var(--p-primary-color)" aria-hidden="true"></i>
                        <i style="background: #047857" aria-hidden="true"></i>
                        <i style="background: #4f46e5" aria-hidden="true"></i>
                        <i style="background: #be123c" aria-hidden="true"></i>
                        <i style="background: #b45309" aria-hidden="true"></i>
                        <span>Any color as your main color</span>
                    </div>
                    <a [routerLink]="'/theming/styled'" class="lp-link lp-panel-foot">Read the theming guide</a>
                </article>
                <article class="lp-panel">
                    <h3 class="lp-h3">Styled or unstyled</h3>
                    <p class="lp-body">Keep our styles, or switch them off and apply your own classes, for example with Tailwind CSS. You keep the behavior and the accessibility.</p>
                    <div class="lp-compare">
                        <div>
                            <span class="lp-tag">Styled</span>
                            <p-button label="Search" />
                        </div>
                        <div>
                            <span class="lp-tag">Unstyled + your classes</span>
                            <p-button
                                label="Search"
                                [unstyled]="true"
                                [pt]="{
                                    root: 'bg-teal-700 hover:bg-teal-800 active:bg-teal-900 cursor-pointer py-2 px-5 rounded-full border-0',
                                    label: 'text-white font-bold'
                                }"
                            />
                        </div>
                    </div>
                    <div class="lp-code" aria-label="Global configuration that switches every component to unstyled mode">
                        <div>
                            <span class="lp-tok-fn">provideOptimus</span><span class="lp-tok-punct">({{ '{' }}</span>
                        </div>
                        <div class="lp-code-indent">unstyled<span class="lp-tok-punct">: </span><span class="lp-tok-value">true</span></div>
                        <div>
                            <span class="lp-tok-punct">{{ '}' }})</span>
                        </div>
                    </div>
                    <a [routerLink]="'/theming/unstyled'" class="lp-link lp-panel-foot">Read the unstyled guide</a>
                </article>
            </div>
        </section>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ThemeSectionComponent {}
