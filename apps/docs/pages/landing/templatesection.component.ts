import { AppConfigService } from '@/service/appconfigservice';
import { SPARKED_DEMO_URL, SPARKED_REPO_URL } from '@/utils/constants';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

@Component({
    selector: 'template-section',
    standalone: true,
    template: `
        <section id="sparked" class="lp-wrap lp-template">
            <a [href]="sparkedDemoUrl" target="_blank" rel="noopener noreferrer" class="lp-shadowed lp-template-frame" aria-label="Open the Sparked live demo">
                <div class="lp-template-bar" aria-hidden="true">sparked.openng.org</div>
                <img [src]="screenshot()" alt="Sparked admin dashboard built with Optimus UI" width="1440" height="900" loading="lazy" />
            </a>
            <div class="lp-head">
                <span class="lp-tag">Starter template</span>
                <h2 class="lp-h2">Start faster with Sparked.</h2>
                <p class="lp-lead">A free admin template built with Optimus UI. It comes with a dashboard, CRUD pages, login and error screens, and light and dark themes.</p>
                <div class="lp-actions">
                    <a [href]="sparkedDemoUrl" target="_blank" rel="noopener noreferrer" class="lp-btn lp-btn-primary">Live demo</a>
                    <a [href]="sparkedRepoUrl" target="_blank" rel="noopener noreferrer" class="lp-btn">Source code</a>
                </div>
            </div>
        </section>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class TemplateSectionComponent {
    private readonly configService = inject(AppConfigService);

    readonly sparkedDemoUrl = SPARKED_DEMO_URL;

    readonly sparkedRepoUrl = SPARKED_REPO_URL;

    readonly screenshot = computed(() => (this.configService.appState().darkTheme ? '/demo/landing/sparked-dark.png' : '/demo/landing/sparked-light.png'));
}
