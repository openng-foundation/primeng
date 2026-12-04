import { DocNavContext, getDocNavContext } from '@/utils/docnav';
import { ChangeDetectionStrategy, Component, inject, Input, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { AppDocSection } from './app.docsection';
import { AppDocSectionNav } from './app.docsection-nav';
import { AppDocCopyMarkdown } from './app.doccopymarkdown';
import { AppDocPageNav } from './app.docpagenav';

@Component({
    selector: 'app-docfeaturessection',
    standalone: true,
    imports: [AppDocSection, AppDocSectionNav, AppDocCopyMarkdown, AppDocPageNav],
    template: ` <div class="doc-main">
            <div class="doc-intro">
                @if (navContext?.trail?.length) {
                    <nav class="doc-breadcrumb" aria-label="Breadcrumb">
                        @for (group of navContext.trail; track group) {
                            <span>{{ group }}</span>
                            <span aria-hidden="true">/</span>
                        }
                        <span class="doc-breadcrumb-current" aria-current="page">{{ navContext.current.name }}</span>
                    </nav>
                }
                <h1>{{ header }}</h1>
                <p>{{ description }}</p>
                @if (componentName || docType === 'page') {
                    <app-doccopymarkdown [componentName]="componentName" [docType]="docType" class="doc-intro-actions" />
                }
            </div>
            <app-docsection [docs]="docs" />
            <app-docpagenav [context]="navContext" />
        </div>
        <app-docsection-nav [docs]="docs" />`,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class.doc-tabpanel]': 'true'
    }
})
export class AppDocFeaturesSection {
    @Input() header!: string;

    @Input() description!: string;

    @Input() docs!: any[];

    @Input() componentName: string = '';

    @Input() docType: 'component' | 'page' = 'component';

    /** Position of this page in the documentation menu: breadcrumb groups and neighbouring pages. */
    readonly navContext: DocNavContext | null = getDocNavContext(inject(Router).url);
}
