import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
    selector: 'migration-section',
    standalone: true,
    template: `
        <section id="migrate" class="lp-band">
            <div class="lp-wrap lp-split">
                <div class="lp-head">
                    <span class="lp-tag">Moving from PrimeNG</span>
                    <h2 class="lp-h2">Switch from PrimeNG in two commands.</h2>
                    <p class="lp-lead">
                        The migration tool replaces the packages and updates your imports for you. Then it lists what still needs a manual change, with the file and line. After that, <span class="lp-mono">ng update</span> brings you to the latest
                        version. You need PrimeNG v21 to start. On an older version? Upgrade to v21 first.
                    </p>
                    <div>
                        <a [href]="migrationGuideUrl" target="_blank" rel="noopener noreferrer" class="lp-btn">
                            <span>Migration guide</span>
                            <i class="pi pi-arrow-right" aria-hidden="true"></i>
                        </a>
                    </div>
                </div>
                <div class="lp-migrate-visual">
                    <div class="lp-migrate-flow" role="img" aria-label="From primeng, paid starting with v22, to @openng/optimus-ui under the MIT open source license">
                        <div class="lp-migrate-from">
                            <strong>primeng</strong>
                            <span>paid starting with v22</span>
                        </div>
                        <div class="lp-migrate-arrow" aria-hidden="true">→</div>
                        <div class="lp-migrate-to">
                            <img src="/logo-icon.svg" alt="" class="dark:invert" width="44" height="46" />
                            <div>
                                <strong>&#64;openng/optimus-ui</strong>
                                <span>MIT open source license</span>
                            </div>
                        </div>
                    </div>
                    <div class="lp-code">
                        <div><span class="lp-tok-prompt">$</span> npm install &#64;openng/optimus-ui&#64;1</div>
                        <div><span class="lp-tok-prompt">$</span> ng generate &#64;openng/optimus-ui&#64;1:migrate-from-primeng</div>
                    </div>
                </div>
            </div>
        </section>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class MigrationSectionComponent {
    readonly migrationGuideUrl = 'https://v1.optimus.openng.org/migration/primeng';
}
