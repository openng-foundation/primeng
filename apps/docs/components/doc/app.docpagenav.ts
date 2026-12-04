import { DocNavContext } from '@/utils/docnav';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-docpagenav',
    standalone: true,
    imports: [RouterLink],
    template: `
        @if (context()?.previous || context()?.next) {
            <nav class="doc-page-nav" aria-label="Previous and next page">
                @if (context()?.previous; as previous) {
                    <a [routerLink]="previous.routerLink" class="doc-page-nav-link" rel="prev">
                        <span class="doc-page-nav-label"><i class="pi pi-arrow-left" aria-hidden="true"></i> Previous</span>
                        <span class="doc-page-nav-title">{{ previous.name }}</span>
                    </a>
                } @else {
                    <span></span>
                }
                @if (context()?.next; as next) {
                    <a [routerLink]="next.routerLink" class="doc-page-nav-link doc-page-nav-next" rel="next">
                        <span class="doc-page-nav-label">Next <i class="pi pi-arrow-right" aria-hidden="true"></i></span>
                        <span class="doc-page-nav-title">{{ next.name }}</span>
                    </a>
                }
            </nav>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppDocPageNav {
    context = input<DocNavContext | null>(null);
}
