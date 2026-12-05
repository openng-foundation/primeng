import { Directive, ViewContainerRef, inject } from '@angular/core';

@Directive({
    selector: '[pDynamicDialogContent]'
})
export class DynamicDialogContent {
    viewContainerRef = inject(ViewContainerRef);
}
