import { Component } from '@angular/core';
import { CascadeSelect } from '@openng/optimus-ui/cascadeselect';

interface Region {
    name: string;
    cities: readonly { name: string }[];
}

@Component({
    imports: [CascadeSelect],
    template: `
        <p-cascadeselect [options]="regions" optionGroupLabel="name" [optionGroupChildren]="['cities']" optionLabel="name" />
        <p-cascadeselect [options]="names" />
        <p-cascadeselect [options]="codes" />
        <p-cascadeselect [options]="pendingOptions" />
    `
})
export class CascadeSelectOptionsFixture {
    readonly regions: readonly Region[] = [{ name: 'Ontario', cities: [{ name: 'Toronto' }] }];
    readonly names = ['Ontario', 'Quebec'];
    readonly codes = [1, 2];
    readonly pendingOptions: Region[] | null | undefined;
}
