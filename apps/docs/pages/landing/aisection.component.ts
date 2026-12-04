import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'ai-section',
    standalone: true,
    imports: [RouterModule],
    template: `
        <section id="ai" class="lp-night">
            <div class="lp-wrap lp-section">
                <div class="lp-head">
                    <span class="lp-tag">AI coding tools</span>
                    <h2 class="lp-h2">Give your AI assistant the <span class="lp-mark">real docs</span>.</h2>
                    <p class="lp-lead">AI tools often guess component names and options, and get them wrong. Optimus UI gives them the exact API and working examples for your version. Pick the option that fits your setup.</p>
                </div>
                <div class="lp-grid">
                    <article class="lp-ai-item">
                        <div class="lp-ai-item-head">
                            <h3 class="lp-h3">MCP server</h3>
                            <span class="lp-tag">Works offline</span>
                        </div>
                        <p class="lp-body">Your assistant looks up components, options and examples while it writes code. Works with Claude Code, Cursor, VS Code and more.</p>
                        <div class="lp-code">npx -y &#64;openng/optimus-ui-mcp</div>
                    </article>
                    <article class="lp-ai-item">
                        <div class="lp-ai-item-head">
                            <h3 class="lp-h3">Agent Skill</h3>
                            <span class="lp-tag">For the whole team</span>
                        </div>
                        <p class="lp-body">Adds the docs to your project, so every teammate's assistant reads the same thing.</p>
                        <div class="lp-code">npx skills add https://optimus.openng.org</div>
                    </article>
                    <article class="lp-ai-item">
                        <div class="lp-ai-item-head">
                            <h3 class="lp-h3">llms.txt</h3>
                            <span class="lp-tag">Nothing to install</span>
                        </div>
                        <p class="lp-body">A plain-text version of the docs that any AI tool can read. Add <code>.md</code> to any docs page URL.</p>
                        <div class="lp-code">optimus.openng.org/llms/llms.txt</div>
                    </article>
                </div>
                <div>
                    <a [routerLink]="'/llms'" class="lp-btn lp-btn-inv">
                        <span>See the setup guide</span>
                        <i class="pi pi-arrow-right" aria-hidden="true"></i>
                    </a>
                </div>
            </div>
        </section>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class AiSectionComponent {}
