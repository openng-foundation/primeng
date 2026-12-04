import { DISCORD_URL, GITHUB_NEW_ISSUE_URL, OPEN_COLLECTIVE_URL } from '@/utils/constants';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'community-section',
    standalone: true,
    imports: [RouterModule],
    template: `
        <section id="contribute" class="lp-wrap lp-section">
            <div class="lp-section-head">
                <div class="lp-head">
                    <span class="lp-tag">Contribute</span>
                    <h2 class="lp-h2">Found a bug? <span class="lp-mark">Help us fix it.</span></h2>
                    <p class="lp-lead">Optimus UI is built by the people who use it. Every bug report, every reproduction and every pull request makes it better for everyone.</p>
                </div>
                <div class="lp-actions">
                    <a [href]="newIssueUrl" target="_blank" rel="noopener noreferrer" class="lp-btn lp-btn-primary">Report a bug</a>
                    <a [routerLink]="'/contribution'" class="lp-btn">Contributing guide</a>
                    <a [href]="discordUrl" target="_blank" rel="noopener noreferrer" class="lp-btn">Join the Discord</a>
                </div>
            </div>
            <div class="lp-grid">
                <article class="lp-step">
                    <span class="lp-step-number" aria-hidden="true">01</span>
                    <h3>Tell us what broke</h3>
                    <p class="lp-body">Open an issue with a short description and a small reproduction. Add your Optimus UI and Angular versions.</p>
                </article>
                <article class="lp-step">
                    <span class="lp-step-number" aria-hidden="true">02</span>
                    <h3>Send a fix</h3>
                    <p class="lp-body">Fork the repo, keep the change small, add a test and open a pull request. Small pull requests get reviewed faster.</p>
                </article>
                <article class="lp-step">
                    <span class="lp-step-number" aria-hidden="true">03</span>
                    <h3>Bring your PrimeNG pull request</h3>
                    <p class="lp-body">Had one that was never merged there? You can move it here with its commits and history intact.</p>
                </article>
            </div>
        </section>

        <section id="support" class="lp-band">
            <div class="lp-wrap lp-support">
                <div class="lp-head">
                    <span class="lp-tag">Support the project</span>
                    <h2 class="lp-h2">Help keep Optimus UI free.</h2>
                    <p class="lp-lead">There is no paid tier and none is planned. If Optimus UI saves you or your company time, you can support it on Open Collective. Donations fund the maintenance effort, and every euro in and out is public.</p>
                    <div class="lp-support-cta">
                        <a [href]="openCollectiveUrl" target="_blank" rel="noopener noreferrer" class="lp-btn lp-btn-primary">
                            <span>Donate on Open Collective</span>
                            <i class="pi pi-arrow-right" aria-hidden="true"></i>
                        </a>
                        <span class="lp-tag lp-tag-code">opencollective.com/openng</span>
                    </div>
                </div>
                <div class="lp-support-ways">
                    <article class="lp-way">
                        <h3>For individuals</h3>
                        <p class="lp-body">Give once or every month, any amount. It all adds up.</p>
                    </article>
                    <article class="lp-way">
                        <h3>For companies</h3>
                        <p class="lp-body">Sponsor the library your product is built on, and help keep it maintained.</p>
                    </article>
                    <article class="lp-way">
                        <h3>No budget? That counts too</h3>
                        <p class="lp-body">Report bugs, review pull requests or answer a question on Discord.</p>
                    </article>
                </div>
            </div>
        </section>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CommunitySectionComponent {
    readonly newIssueUrl = GITHUB_NEW_ISSUE_URL;

    readonly discordUrl = DISCORD_URL;

    readonly openCollectiveUrl = OPEN_COLLECTIVE_URL;
}
