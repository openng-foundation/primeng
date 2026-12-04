import { Component } from '@angular/core';
import { CascadeSelect } from '@openng/optimus-ui/cascadeselect';

interface Region {
    name: string;
    cities: readonly { name: string }[];
}

@Component({
    imports: [CascadeSelect],
    template: `
        <p-cascadeselect [options]="regions" [value]="selectedCity" optionGroupLabel="name" [optionGroupChildren]="['cities']" optionLabel="name" />
        <p-cascadeselect [options]="names" />
        <p-cascadeselect [options]="codes" [value]="selectedCode" />
        <p-cascadeselect [options]="pendingOptions" />
    `
})
export class CascadeSelectOptionsFixture {
    readonly regions: readonly Region[] = [{ name: 'Ontario', cities: [{ name: 'Toronto' }] }];
    readonly selectedCity = this.regions[0].cities[0];
    readonly names = ['Ontario', 'Quebec'];
    readonly codes = [1, 2];
    readonly selectedCode = 2;
    readonly pendingOptions: Region[] | null | undefined;
}
