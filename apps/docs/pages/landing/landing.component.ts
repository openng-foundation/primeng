import { AppMenuComponent } from '@/components/layout/menu/app.menu.component';
import { AppTopBarComponent } from '@/components/layout/topbar/app.topbar.component';
import { AppConfigService } from '@/service/appconfigservice';
import { GITHUB_REPO_URL } from '@/utils/constants';
import { CommonModule } from '@angular/common';
import { Component, computed, OnInit } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { DomHandler } from '@openng/optimus-ui/dom';
import { AiSectionComponent } from './aisection.component';
import { CommunitySectionComponent } from './communitysection.component';
import { FooterSectionComponent } from './footersection.component';
import { HeroSectionComponent } from './herosection.component';
import { MaintainedSectionComponent } from './maintainedsection.component';
import { MigrationSectionComponent } from './migrationsection.component';
import { TemplateSectionComponent } from './templatesection.component';
import { ThemeSectionComponent } from './themesection.component';

@Component({
    selector: 'landing',
    standalone: true,
    templateUrl: './landing.component.html',
    imports: [
        CommonModule,
        RouterModule,
        AppTopBarComponent,
        AppMenuComponent,
        HeroSectionComponent,
        ThemeSectionComponent,
        AiSectionComponent,
        MigrationSectionComponent,
        TemplateSectionComponent,
        MaintainedSectionComponent,
        CommunitySectionComponent,
        FooterSectionComponent
    ]
})
export class LandingComponent implements OnInit {
    readonly githubRepoUrl = GITHUB_REPO_URL;

    isNewsActive = computed(() => this.configService.newsActive());

    isDarkMode = computed(() => this.configService.appState().darkTheme);

    isMenuActive = computed(() => this.configService.appState().menuActive);

    landingClass = computed(() => {
        return {
            'layout-dark': this.isDarkMode(),
            'layout-light': !this.isDarkMode(),
            'layout-news-active': this.isNewsActive()
        };
    });

    constructor(
        private configService: AppConfigService,
        private metaService: Meta,
        private titleService: Title
    ) {}

    hideMenu() {
        this.configService.hideMenu();
        DomHandler.unblockBodyScroll('blocked-scroll');
    }

    ngOnInit() {
        this.titleService.setTitle('Optimus UI - Angular UI Component Library');
        this.metaService.updateTag({
            name: 'description',
            content: 'Optimus UI is the open source UI library for Angular: 80+ accessible components, free under the MIT license, up to date with Angular 22, with AI tooling built in.'
        });
    }
}
