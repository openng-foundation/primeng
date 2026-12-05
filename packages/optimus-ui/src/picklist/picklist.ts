import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    inject,
    input,
    model,
    NgModule,
    numberAttribute,
    OutputEmitterRef,
    TemplateRef,
    ViewEncapsulation,
    viewChild,
    contentChild,
    contentChildren,
    output,
    afterEveryRender,
    computed,
    effect,
    signal,
    untracked
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { find, findIndexInList, isEmpty, setAttribute, uuid } from '@openng/optimus-ui-utils';
import { FilterService, PrimeTemplate, SharedModule } from '@openng/optimus-ui/api';
import { BaseComponent, PARENT_INSTANCE } from '@openng/optimus-ui/basecomponent';
import { Bind, BindModule } from '@openng/optimus-ui/bind';
import { ButtonModule, ButtonProps } from '@openng/optimus-ui/button';
import { AngleDoubleDownIcon, AngleDoubleLeftIcon, AngleDoubleRightIcon, AngleDoubleUpIcon, AngleDownIcon, AngleLeftIcon, AngleRightIcon, AngleUpIcon } from '@openng/optimus-ui/icons';
import { Listbox, ListboxChangeEvent } from '@openng/optimus-ui/listbox';
import { Ripple } from '@openng/optimus-ui/ripple';
import { Nullable, VoidListener } from '@openng/optimus-ui/ts-helpers';
import {
    PickListFilterOptions,
    PickListFilterTemplateContext,
    PickListItemTemplateContext,
    PickListMoveAllToSourceEvent,
    PickListMoveAllToTargetEvent,
    PickListMoveToSourceEvent,
    PickListMoveToTargetEvent,
    PickListSourceFilterEvent,
    PickListSourceReorderEvent,
    PickListSourceSelectEvent,
    PickListTargetFilterEvent,
    PickListTargetReorderEvent,
    PickListTargetSelectEvent,
    PickListTransferIconTemplateContext
} from '@openng/optimus-ui/types/picklist';
import { PickListStyle } from './style/pickliststyle';

/**
 * PickList is used to reorder items between different lists.
 * @group Components
 */
@Component({
    selector: 'p-pickList, p-picklist, p-pick-list',
    imports: [
        CommonModule,
        ButtonModule,
        Ripple,
        DragDropModule,
        AngleDoubleDownIcon,
        AngleDoubleLeftIcon,
        AngleDoubleRightIcon,
        AngleDoubleUpIcon,
        AngleDownIcon,
        AngleLeftIcon,
        AngleRightIcon,
        AngleUpIcon,
        Listbox,
        FormsModule,
        SharedModule,
        BindModule
    ],
    template: `
        <div [ngStyle]="style()" [class]="cn(cx('root'), styleClass())" cdkDropListGroup [pBind]="ptm('root')">
            <div [class]="cx('sourceControls')" *ngIf="showSourceControls()" [pBind]="ptm('sourceControls')" [attr.data-pc-group-section]="'controls'">
                <button
                    type="button"
                    [attr.aria-label]="moveUpAriaLabel"
                    pButton
                    pRipple
                    severity="secondary"
                    [disabled]="sourceMoveDisabled()"
                    (click)="moveUp(sourcelist, source(), selectedItemsSource(), onSourceReorder, SOURCE_LIST)"
                    [buttonProps]="getButtonProps('moveup')"
                    [pt]="ptm('pcSourceMoveUpButton')"
                    [unstyled]="unstyled()"
                >
                    <svg data-p-icon="angle-up" *ngIf="!moveUpIconTemplate() && !_moveUpIconTemplate()" [pt]="ptm('pcSourceMoveUpButton')['icon']" pButtonIcon />
                    <ng-template *ngTemplateOutlet="moveUpIconTemplate() || _moveUpIconTemplate()"></ng-template>
                </button>
                <button
                    type="button"
                    [attr.aria-label]="moveTopAriaLabel"
                    pButton
                    pRipple
                    severity="secondary"
                    [disabled]="sourceMoveDisabled()"
                    (click)="moveTop(sourcelist, source(), selectedItemsSource(), onSourceReorder, SOURCE_LIST)"
                    [buttonProps]="getButtonProps('movetop')"
                    [pt]="ptm('pcSourceMoveTopButton')"
                    [unstyled]="unstyled()"
                >
                    <svg data-p-icon="angle-double-up" *ngIf="!moveTopIconTemplate() && !_moveTopIconTemplate()" pButtonIcon [pt]="ptm('pcSourceMoveTopButton')['icon']" />
                    <ng-template *ngTemplateOutlet="moveTopIconTemplate() || _moveTopIconTemplate()"></ng-template>
                </button>
                <button
                    type="button"
                    [attr.aria-label]="moveDownAriaLabel"
                    pButton
                    pRipple
                    severity="secondary"
                    [disabled]="sourceMoveDisabled()"
                    (click)="moveDown(sourcelist, source(), selectedItemsSource(), onSourceReorder, SOURCE_LIST)"
                    [buttonProps]="getButtonProps('movedown')"
                    [pt]="ptm('pcSourceMoveDownButton')"
                    [unstyled]="unstyled()"
                    hostName="picklist"
                >
                    <svg data-p-icon="angle-down" *ngIf="!moveDownIconTemplate() && !_moveDownIconTemplate()" pButtonIcon [pt]="ptm('pcSourceMoveDownButton')['icon']" />
                    <ng-template *ngTemplateOutlet="moveDownIconTemplate() || _moveDownIconTemplate()"></ng-template>
                </button>
                <button
                    type="button"
                    [attr.aria-label]="moveBottomAriaLabel"
                    pButton
                    pRipple
                    severity="secondary"
                    [disabled]="sourceMoveDisabled()"
                    (click)="moveBottom(sourcelist, source(), selectedItemsSource(), onSourceReorder, SOURCE_LIST)"
                    [buttonProps]="getButtonProps('movebottom')"
                    [pt]="ptm('pcSourceMoveBottomButton')"
                    [unstyled]="unstyled()"
                    hostName="picklist"
                >
                    <svg data-p-icon="angle-double-down" *ngIf="!moveBottomIconTemplate() && !_moveBottomIconTemplate()" pButtonIcon [pt]="ptm('pcSourceMoveBottomButton')['icon']" />
                    <ng-template *ngTemplateOutlet="moveBottomIconTemplate() || _moveBottomIconTemplate()"></ng-template>
                </button>
            </div>
            <div [class]="cx('sourceListContainer')" [attr.data-pc-group-section]="'listcontainer'" [pBind]="ptm('sourceListContainer')">
                <p-listbox
                    #sourcelist
                    [ariaLabel]="sourceAriaLabel()"
                    [multiple]="true"
                    [options]="sourceOptions"
                    [(ngModel)]="selectedItemsSource"
                    [ngModelOptions]="{ standalone: true }"
                    [optionLabel]="dataKey() ?? 'name'"
                    [id]="idSource + '_list'"
                    [listStyle]="sourceStyle()"
                    [striped]="stripedRows()"
                    [tabindex]="tabindex()"
                    (onFocus)="onListFocus($event, SOURCE_LIST)"
                    (onBlur)="onListBlur($event, SOURCE_LIST)"
                    (onChange)="onChangeSelection($event, SOURCE_LIST)"
                    (onDblClick)="onSourceItemDblClick()"
                    [disabled]="disabled()"
                    [optionDisabled]="sourceOptionDisabled()"
                    [metaKeySelection]="metaKeySelection()"
                    [scrollHeight]="scrollHeight()"
                    [autoOptionFocus]="autoOptionFocus()"
                    [filter]="filterBy() && showSourceFilter()"
                    [filterBy]="filterBy()"
                    [filterLocale]="filterLocale()"
                    [filterMatchMode]="filterMatchMode()"
                    [filterPlaceHolder]="sourceFilterPlaceholder()"
                    [dragdrop]="dragdrop()"
                    [dropListData]="source()"
                    (onDrop)="onDrop($event, SOURCE_LIST)"
                    (onFilter)="onFilter($event.originalEvent, SOURCE_LIST)"
                    [pt]="ptm('pcListbox')"
                    hostName="picklist"
                    [attr.data-pc-group-section]="'list'"
                    [unstyled]="unstyled()"
                >
                    <ng-container *ngIf="sourceHeaderTemplate() || _sourceHeaderTemplate() || sourceHeader()">
                        <ng-template #header>
                            <div *ngIf="!sourceHeaderTemplate() && !_sourceHeaderTemplate()">{{ sourceHeader() }}</div>
                            <ng-template *ngTemplateOutlet="sourceHeaderTemplate() || _sourceHeaderTemplate()"></ng-template>
                        </ng-template>
                    </ng-container>
                    <ng-container *ngIf="sourceFilterTemplate() || _sourceFilterTemplate()">
                        <ng-template #filter>
                            <ng-template *ngTemplateOutlet="sourceFilterTemplate() || _sourceFilterTemplate(); context: { options: sourceFilterOptions() }"></ng-template>
                        </ng-template>
                    </ng-container>
                    <ng-container *ngIf="sourceFilterIconTemplate() || _sourceFilterIconTemplate()">
                        <ng-container *ngTemplateOutlet="sourceFilterIconTemplate() || _sourceFilterIconTemplate()"></ng-container>
                    </ng-container>
                    <ng-container *ngIf="itemTemplate() || _itemTemplate()">
                        <ng-template #item let-item let-index="index" let-selected="selected" let-disabled="disabled">
                            <ng-container *ngTemplateOutlet="itemTemplate() || _itemTemplate(); context: { $implicit: item, index: index, selected: selected, disabled: disabled }"></ng-container>
                        </ng-template>
                    </ng-container>
                    <ng-container *ngIf="emptyMessageSourceTemplate() || _emptyMessageSourceTemplate()">
                        <ng-template #empty>
                            <ng-container *ngTemplateOutlet="emptyMessageSourceTemplate() || _emptyMessageSourceTemplate()"></ng-container>
                        </ng-template>
                    </ng-container>
                    <ng-container *ngIf="emptyFilterMessageSourceTemplate() || _emptyFilterMessageSourceTemplate()">
                        <ng-template #emptyfilter>
                            <ng-container *ngTemplateOutlet="emptyFilterMessageSourceTemplate() || _emptyFilterMessageSourceTemplate()"></ng-container>
                        </ng-template>
                    </ng-container>
                </p-listbox>
            </div>
            <div [class]="cx('transferControls')" [attr.data-pc-group-section]="'controls'" [pBind]="ptm('transferControls')">
                <button
                    type="button"
                    [attr.aria-label]="moveToTargetAriaLabel"
                    pButton
                    pRipple
                    severity="secondary"
                    [disabled]="moveRightDisabled()"
                    (click)="moveRight()"
                    [buttonProps]="getButtonProps('movetotarget')"
                    [pt]="ptm('pcMoveToTargetButton')"
                    hostName="picklist"
                    [unstyled]="unstyled()"
                >
                    <ng-container *ngIf="!moveToTargetIconTemplate() && !_moveToTargetIconTemplate()">
                        <svg data-p-icon="angle-right" *ngIf="!viewChanged()" pButtonIcon [pt]="ptm('pcMoveToTargetButton')['icon']" />
                        <svg data-p-icon="angle-down" *ngIf="viewChanged()" pButtonIcon [pt]="ptm('pcMoveToTargetButton')['icon']" />
                    </ng-container>
                    <ng-template *ngTemplateOutlet="moveToTargetIconTemplate() || _moveToTargetIconTemplate(); context: { $implicit: viewChanged() }"></ng-template>
                </button>
                <button
                    type="button"
                    [attr.aria-label]="moveAllToTargetAriaLabel"
                    pButton
                    pRipple
                    severity="secondary"
                    [disabled]="moveAllRightDisabled()"
                    (click)="moveAllRight()"
                    [buttonProps]="getButtonProps('movealltotarget')"
                    [pt]="ptm('pcMoveAllToTargetButton')"
                    [unstyled]="unstyled()"
                >
                    <ng-container *ngIf="!moveAllToTargetIconTemplate() && !_moveAllToTargetIconTemplate()">
                        <svg data-p-icon="angle-double-right" *ngIf="!viewChanged()" pButtonIcon [pt]="ptm('pcMoveAllToTargetButton')['icon']" />
                        <svg data-p-icon="angle-double-down" *ngIf="viewChanged()" pButtonIcon [pt]="ptm('pcMoveAllToTargetButton')['icon']" />
                    </ng-container>
                    <ng-template *ngTemplateOutlet="moveAllToTargetIconTemplate() || _moveAllToTargetIconTemplate(); context: { $implicit: viewChanged() }"></ng-template>
                </button>
                <button
                    type="button"
                    [attr.aria-label]="moveToSourceAriaLabel"
                    pButton
                    pRipple
                    severity="secondary"
                    [disabled]="moveLeftDisabled()"
                    (click)="moveLeft()"
                    [buttonProps]="getButtonProps('movetosource')"
                    [pt]="ptm('pcMoveToSourceButton')"
                    hostName="picklist"
                    [unstyled]="unstyled()"
                >
                    <ng-container *ngIf="!moveToSourceIconTemplate() && !_moveToSourceIconTemplate()">
                        <svg data-p-icon="angle-left" *ngIf="!viewChanged()" pButtonIcon [pt]="ptm('pcMoveToSourceButton')['icon']" />
                        <svg data-p-icon="angle-up" *ngIf="viewChanged()" pButtonIcon [pt]="ptm('pcMoveToSourceButton')['icon']" />
                    </ng-container>
                    <ng-template *ngTemplateOutlet="moveToSourceIconTemplate() || _moveToSourceIconTemplate(); context: { $implicit: viewChanged() }"></ng-template>
                </button>
                <button
                    type="button"
                    [attr.aria-label]="moveAllToSourceAriaLabel"
                    pButton
                    pRipple
                    severity="secondary"
                    [disabled]="moveAllLeftDisabled()"
                    (click)="moveAllLeft()"
                    [buttonProps]="getButtonProps('movealltosource')"
                    [pt]="ptm('pcMoveAllToSourceButton')"
                    hostName="picklist"
                    [unstyled]="unstyled()"
                >
                    <ng-container *ngIf="!moveAllToSourceIconTemplate() && !_moveAllToSourceIconTemplate()">
                        <svg data-p-icon="angle-double-left" *ngIf="!viewChanged()" pButtonIcon [pt]="ptm('pcMoveAllToSourceButton')['icon']" />
                        <svg data-p-icon="angle-double-up" *ngIf="viewChanged()" pButtonIcon [pt]="ptm('pcMoveAllToSourceButton')['icon']" />
                    </ng-container>
                    <ng-template *ngTemplateOutlet="moveAllToSourceIconTemplate() || _moveAllToSourceIconTemplate(); context: { $implicit: viewChanged() }"></ng-template>
                </button>
            </div>
            <div [class]="cx('targetListContainer')" [attr.data-pc-group-section]="'listcontainer'" [pBind]="ptm('targetListContainer')">
                <p-listbox
                    #targetlist
                    [ariaLabel]="targetAriaLabel()"
                    [multiple]="true"
                    [options]="targetOptions"
                    [(ngModel)]="selectedItemsTarget"
                    [ngModelOptions]="{ standalone: true }"
                    [optionLabel]="dataKey() ?? 'name'"
                    [id]="idTarget + '_list'"
                    [listStyle]="targetStyle()"
                    [striped]="stripedRows()"
                    [tabindex]="tabindex()"
                    (onFocus)="onListFocus($event, TARGET_LIST)"
                    (onBlur)="onListBlur($event, TARGET_LIST)"
                    (onChange)="onChangeSelection($event, TARGET_LIST)"
                    (onDblClick)="onTargetItemDblClick()"
                    [disabled]="disabled()"
                    [optionDisabled]="targetOptionDisabled()"
                    [metaKeySelection]="metaKeySelection()"
                    [scrollHeight]="scrollHeight()"
                    [autoOptionFocus]="autoOptionFocus()"
                    [filter]="filterBy() && showTargetFilter()"
                    [filterBy]="filterBy()"
                    [filterLocale]="filterLocale()"
                    [filterMatchMode]="filterMatchMode()"
                    [filterPlaceHolder]="targetFilterPlaceholder()"
                    [dragdrop]="dragdrop()"
                    [dropListData]="target()"
                    (onDrop)="onDrop($event, TARGET_LIST)"
                    (onFilter)="onFilter($event.originalEvent, TARGET_LIST)"
                    [pt]="ptm('pcListbox')"
                    [attr.data-pc-group-section]="'list'"
                    hostName="picklist"
                    [unstyled]="unstyled()"
                >
                    <ng-container *ngIf="targetHeaderTemplate() || _targetHeaderTemplate() || targetHeader()">
                        <ng-template #header>
                            <div *ngIf="!targetHeaderTemplate() && !_targetHeaderTemplate()">{{ targetHeader() }}</div>
                            <ng-template *ngTemplateOutlet="targetHeaderTemplate() || _targetHeaderTemplate()"></ng-template>
                        </ng-template>
                    </ng-container>
                    <ng-container *ngIf="targetFilterTemplate() || _targetFilterTemplate()">
                        <ng-template #filter>
                            <ng-template *ngTemplateOutlet="targetFilterTemplate() || _targetFilterTemplate(); context: { options: targetFilterOptions() }"></ng-template>
                        </ng-template>
                    </ng-container>
                    <ng-container *ngIf="targetFilterIconTemplate() || _targetFilterIconTemplate()">
                        <ng-container *ngTemplateOutlet="targetFilterIconTemplate() || _targetFilterIconTemplate()"></ng-container>
                    </ng-container>
                    <ng-container *ngIf="itemTemplate() || _itemTemplate()">
                        <ng-template #item let-item let-index="index" let-selected="selected" let-disabled="disabled">
                            <ng-container *ngTemplateOutlet="itemTemplate() || _itemTemplate(); context: { $implicit: item, index: index, selected: selected, disabled: disabled }"></ng-container>
                        </ng-template>
                    </ng-container>
                    <ng-container *ngIf="emptyMessageTargetTemplate() || _emptyMessageTargetTemplate()">
                        <ng-template #empty>
                            <ng-container *ngTemplateOutlet="emptyMessageTargetTemplate() || _emptyMessageTargetTemplate()"></ng-container>
                        </ng-template>
                    </ng-container>
                    <ng-container *ngIf="emptyFilterMessageTargetTemplate() || _emptyFilterMessageTargetTemplate()">
                        <ng-template #emptyfilter>
                            <ng-container *ngTemplateOutlet="emptyFilterMessageTargetTemplate() || _emptyFilterMessageTargetTemplate()"></ng-container>
                        </ng-template>
                    </ng-container>
                </p-listbox>
            </div>
            <div [class]="cx('targetControls')" *ngIf="showTargetControls()" [attr.data-pc-group-section]="'controls'" [pBind]="ptm('targetControls')">
                <button
                    type="button"
                    [attr.aria-label]="moveUpAriaLabel"
                    pButton
                    pRipple
                    severity="secondary"
                    [disabled]="targetMoveDisabled()"
                    (click)="moveUp(targetlist, target(), selectedItemsTarget(), onTargetReorder, TARGET_LIST)"
                    [buttonProps]="getButtonProps('moveup')"
                    [pt]="ptm('pcTargetMoveUpButton')"
                    hostName="picklist"
                    [unstyled]="unstyled()"
                >
                    <svg data-p-icon="angle-up" *ngIf="!moveUpIconTemplate() && !_moveUpIconTemplate()" pButtonIcon [pt]="ptm('pcTargetMoveUpButton')['icon']" />
                    <ng-template *ngTemplateOutlet="moveUpIconTemplate() || _moveUpIconTemplate()"></ng-template>
                </button>
                <button
                    type="button"
                    [attr.aria-label]="moveTopAriaLabel"
                    pButton
                    pRipple
                    severity="secondary"
                    [disabled]="targetMoveDisabled()"
                    (click)="moveTop(targetlist, target(), selectedItemsTarget(), onTargetReorder, TARGET_LIST)"
                    [buttonProps]="getButtonProps('movetop')"
                    [pt]="ptm('pcTargetMoveTopButton')"
                    hostName="picklist"
                    [unstyled]="unstyled()"
                >
                    <svg data-p-icon="angle-double-up" *ngIf="!moveTopIconTemplate() && !_moveTopIconTemplate()" pButtonIcon [pt]="ptm('pcTargetMoveTopButton')['icon']" />
                    <ng-template *ngTemplateOutlet="moveTopIconTemplate() || _moveTopIconTemplate()"></ng-template>
                </button>
                <button
                    type="button"
                    [attr.aria-label]="moveDownAriaLabel"
                    pButton
                    pRipple
                    severity="secondary"
                    [disabled]="targetMoveDisabled()"
                    (click)="moveDown(targetlist, target(), selectedItemsTarget(), onTargetReorder, TARGET_LIST)"
                    [buttonProps]="getButtonProps('movedown')"
                    [pt]="ptm('pcTargetMoveDownButton')"
                    hostName="picklist"
                    [unstyled]="unstyled()"
                >
                    <svg data-p-icon="angle-down" *ngIf="!moveDownIconTemplate() && !_moveDownIconTemplate()" pButtonIcon [pt]="ptm('pcTargetMoveDownButton')['icon']" />
                    <ng-template *ngTemplateOutlet="moveDownIconTemplate() || _moveDownIconTemplate()"></ng-template>
                </button>
                <button
                    type="button"
                    [attr.aria-label]="moveBottomAriaLabel"
                    pButton
                    pRipple
                    severity="secondary"
                    [disabled]="targetMoveDisabled()"
                    (click)="moveBottom(targetlist, target(), selectedItemsTarget(), onTargetReorder, TARGET_LIST)"
                    [buttonProps]="getButtonProps('movebottom')"
                    [pt]="ptm('pcTargetMoveBottomButton')"
                    hostName="picklist"
                    [unstyled]="unstyled()"
                >
                    <svg data-p-icon="angle-double-down" *ngIf="!moveBottomIconTemplate() && !_moveBottomIconTemplate()" pButtonIcon [pt]="ptm('pcTargetMoveBottomButton')['icon']" />
                    <ng-template *ngTemplateOutlet="moveBottomIconTemplate() || _moveBottomIconTemplate()"></ng-template>
                </button>
            </div>
        </div>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [PickListStyle, { provide: PARENT_INSTANCE, useExisting: PickList }],
    hostDirectives: [Bind]
})
export class PickList extends BaseComponent {
    componentName = 'PickList';

    hostName = input<any>('');

    bindDirectiveInstance = inject(Bind, { self: true });

    constructor() {
        super();

        afterEveryRender(() => {
            this.bindDirectiveInstance.setAttrs(this.ptm('host'));
        });

        let previousBreakpoint = '960px';
        effect(() => {
            const breakpoint = this.breakpoint();

            if (breakpoint === previousBreakpoint) {
                return;
            }

            previousBreakpoint = breakpoint;

            untracked(() => {
                if (isPlatformBrowser(this.platformId)) {
                    this.destroyMedia();
                    this.initMedia();
                }
            });
        });
    }
    /**
     * An array of objects for the source list.
     * @group Props
     */
    source = model<any[]>([]);
    /**
     * An array of objects for the target list.
     * @group Props
     */
    target = model<any[]>([]);
    /**
     * Name of the field that uniquely identifies the options.
     * @group Props
     */
    dataKey = input<string | undefined>(undefined);
    /**
     * Text for the source list caption
     * @group Props
     */
    sourceHeader = input<string | undefined>(undefined);
    /**
     * Index of the element in tabbing order.
     * @group Props
     */
    tabindex = input<number | undefined, unknown>(0, { transform: numberAttribute });
    /**
     * Defines a string that labels the move to right button for accessibility.
     * @group Props
     */
    rightButtonAriaLabel = input<string | undefined>(undefined);
    /**
     * Defines a string that labels the move to left button for accessibility.
     * @group Props
     */
    leftButtonAriaLabel = input<string | undefined>(undefined);
    /**
     * Defines a string that labels the move to all right button for accessibility.
     * @group Props
     */
    allRightButtonAriaLabel = input<string | undefined>(undefined);
    /**
     * Defines a string that labels the move to all left button for accessibility.
     * @group Props
     */
    allLeftButtonAriaLabel = input<string | undefined>(undefined);
    /**
     * Defines a string that labels the move to up button for accessibility.
     * @group Props
     */
    upButtonAriaLabel = input<string | undefined>(undefined);
    /**
     * Defines a string that labels the move to down button for accessibility.
     * @group Props
     */
    downButtonAriaLabel = input<string | undefined>(undefined);
    /**
     * Defines a string that labels the move to top button for accessibility.
     * @group Props
     */
    topButtonAriaLabel = input<string | undefined>(undefined);
    /**
     * Defines a string that labels the move to bottom button for accessibility.
     * @group Props
     */
    bottomButtonAriaLabel = input<string | undefined>(undefined);
    /**
     * Defines a string that labels the source list.
     * @group Props
     */
    sourceAriaLabel = input<string | undefined>(undefined);
    /**
     * Defines a string that labels the target list.
     * @group Props
     */
    targetAriaLabel = input<string | undefined>(undefined);
    /**
     * Text for the target list caption
     * @group Props
     */
    targetHeader = input<string | undefined>(undefined);
    /**
     * When enabled orderlist adjusts its controls based on screen size.
     * @group Props
     */
    responsive = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * When specified displays an input field to filter the items on keyup and decides which field to search (Accepts multiple fields with a comma).
     * @group Props
     */
    filterBy = input<string | undefined>(undefined);
    /**
     * Locale to use in filtering. The default locale is the host environment's current locale.
     * @group Props
     */
    filterLocale = input<string | undefined>(undefined);
    /**
     * Function to optimize the dom operations by delegating to ngForTrackBy, default algorithm checks for object identity. Use sourceTrackBy or targetTrackBy in case different algorithms are needed per list.
     * @group Props
     */
    trackBy = input<Function>((index: number, item: any) => item);
    /**
     * Function to optimize the dom operations by delegating to ngForTrackBy in source list, default algorithm checks for object identity.
     * @group Props
     */
    sourceTrackBy = input<Function | undefined>(undefined);
    /**
     * Function to optimize the dom operations by delegating to ngForTrackBy in target list, default algorithm checks for object identity.
     * @group Props
     */
    targetTrackBy = input<Function | undefined>(undefined);
    /**
     * Whether to show filter input for source list when filterBy is enabled.
     * @group Props
     */
    showSourceFilter = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether to show filter input for target list when filterBy is enabled.
     * @group Props
     */
    showTargetFilter = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Defines how multiple items can be selected, when true metaKey needs to be pressed to select or unselect an item and when set to false selection of each item can be toggled individually. On touch enabled devices, metaKeySelection is turned off automatically.
     * @group Props
     */
    metaKeySelection = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether to enable dragdrop based reordering.
     * @group Props
     */
    dragdrop = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Inline style of the component.
     * @group Props
     */
    style = input<{ [klass: string]: any } | null | undefined>(undefined);
    /**
     * Style class of the component.
     * @group Props
     */
    styleClass = input<string | undefined>(undefined);
    /**
     * Inline style of the source list element.
     * @group Props
     */
    sourceStyle = input<any>(undefined);
    /**
     * Inline style of the target list element.
     * @group Props
     */
    targetStyle = input<any>(undefined);
    /**
     * Whether to show buttons of source list.
     * @group Props
     */
    showSourceControls = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether to show buttons of target list.
     * @group Props
     */
    showTargetControls = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Placeholder text on source filter input.
     * @group Props
     */
    sourceFilterPlaceholder = input<string | undefined>(undefined);
    /**
     * Placeholder text on target filter input.
     * @group Props
     */
    targetFilterPlaceholder = input<string | undefined>(undefined);
    /**
     * When present, it specifies that the component should be disabled.
     * @group Props
     */
    disabled = input<boolean, unknown>(false, { transform: booleanAttribute });

    /**
     * Name of the disabled field of a target option or function to determine disabled state.
     * @group Props
     */
    sourceOptionDisabled = input<string | ((item: any) => boolean) | undefined>(undefined);

    /**
     * Name of the disabled field of a target option or function to determine disabled state.
     * @group Props
     */
    targetOptionDisabled = input<string | ((item: any) => boolean) | undefined>(undefined);

    /**
     * Defines a string that labels the filter input of source list.
     * @group Props
     */
    ariaSourceFilterLabel = input<string | undefined>(undefined);
    /**
     * Defines a string that labels the filter input of target list.
     * @group Props
     */
    ariaTargetFilterLabel = input<string | undefined>(undefined);
    /**
     * Defines how the items are filtered.
     * @group Props
     */
    filterMatchMode = input<'contains' | 'startsWith' | 'endsWith' | 'equals' | 'notEquals' | 'in' | 'lt' | 'lte' | 'gt' | 'gte' | string>('contains');
    /**
     * Whether to displays rows with alternating colors.
     * @group Props
     */
    stripedRows = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Keeps selection on the transfer list.
     * @group Props
     */
    keepSelection = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Height of the viewport, a scrollbar is defined if height of list exceeds this value.
     * @group Props
     */
    scrollHeight = input<string>('14rem');
    /**
     * Whether to focus on the first visible or selected element.
     * @group Props
     */
    autoOptionFocus = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Used to pass all properties of the ButtonProps to the Button component.
     * @group Props
     */
    buttonProps = input<ButtonProps>({ severity: 'secondary' });
    /**
     * Used to pass all properties of the ButtonProps to the move up button inside the component.
     * @group Props
     */
    moveUpButtonProps = input<ButtonProps>(undefined as any);
    /**
     * 	Used to pass all properties of the ButtonProps to the move top button inside the component.
     * @group Props
     */
    moveTopButtonProps = input<ButtonProps>(undefined as any);
    /**
     * 	Used to pass all properties of the ButtonProps to the move down button inside the component.
     * @group Props
     */
    moveDownButtonProps = input<ButtonProps>(undefined as any);
    /**
     * 	Used to pass all properties of the ButtonProps to the move bottom button inside the component.
     * @group Props
     */
    moveBottomButtonProps = input<ButtonProps>(undefined as any);
    /**
     * 	Used to pass all properties of the ButtonProps to the move to target button inside the component.
     * @group Props
     */
    moveToTargetProps = input<ButtonProps>(undefined as any);
    /**
     * 	Used to pass all properties of the ButtonProps to the move all to target button inside the component.
     * @group Props
     */
    moveAllToTargetProps = input<ButtonProps>(undefined as any);
    /**
     *  Used to pass all properties of the ButtonProps to the move to source button inside the component.
     * @group Props
     */
    moveToSourceProps = input<ButtonProps>(undefined as any);
    /**
     *  Used to pass all properties of the ButtonProps to the move all to source button inside the component.
     * @group Props
     */
    moveAllToSourceProps = input<ButtonProps>(undefined as any);

    /**
     * Indicates the width of the screen at which the component should change its behavior.
     * @group Props
     */
    breakpoint = input<string>('960px');
    /**
     * Callback to invoke when items are moved from target to source.
     * @param {PickListMoveToSourceEvent} event - Custom move to source event.
     * @group Emits
     */
    readonly onMoveToSource = output<PickListMoveToSourceEvent>();
    /**
     * Callback to invoke when all items are moved from target to source.
     * @param {PickListMoveAllToSourceEvent} event - Custom move all to source event.
     * @group Emits
     */
    readonly onMoveAllToSource = output<PickListMoveAllToSourceEvent>();
    /**
     * Callback to invoke when all items are moved from source to target.
     * @param {PickListMoveAllToTargetEvent} event - Custom move all to target event.
     * @group Emits
     */
    readonly onMoveAllToTarget = output<PickListMoveAllToTargetEvent>();
    /**
     * Callback to invoke when items are moved from source to target.
     * @param {PickListMoveToTargetEvent} event - Custom move to target event.
     * @group Emits
     */
    readonly onMoveToTarget = output<PickListMoveToTargetEvent>();
    /**
     * Callback to invoke when items are reordered within source list.
     * @param {PickListSourceReorderEvent} event - Custom source reorder event.
     * @group Emits
     */
    readonly onSourceReorder = output<PickListSourceReorderEvent>();
    /**
     * Callback to invoke when items are reordered within target list.
     * @param {PickListTargetReorderEvent} event - Custom target reorder event.
     * @group Emits
     */
    readonly onTargetReorder = output<PickListTargetReorderEvent>();
    /**
     * Callback to invoke when items are selected within source list.
     * @param {PickListSourceSelectEvent} event - Custom source select event.
     * @group Emits
     */
    readonly onSourceSelect = output<PickListSourceSelectEvent>();
    /**
     * Callback to invoke when items are selected within target list.
     * @param {PickListTargetSelectEvent} event - Custom target select event.
     * @group Emits
     */
    readonly onTargetSelect = output<PickListTargetSelectEvent>();
    /**
     * Callback to invoke when the source list is filtered
     * @param {PickListSourceFilterEvent} event - Custom source filter event.
     * @group Emits
     */
    readonly onSourceFilter = output<PickListSourceFilterEvent>();
    /**
     * Callback to invoke when the target list is filtered
     * @param {PickListTargetFilterEvent} event - Custom target filter event.
     * @group Emits
     */
    readonly onTargetFilter = output<PickListTargetFilterEvent>();

    /**
     * Callback to invoke when the list is focused
     * @param {Event} event - Browser event.
     * @group Emits
     */
    readonly onFocus = output<Event>();

    /**
     * Callback to invoke when the list is blurred
     * @param {Event} event - Browser event.
     * @group Emits
     */
    readonly onBlur = output<Event>();

    readonly listViewSourceChild = viewChild.required<Listbox>('sourcelist');

    readonly listViewTargetChild = viewChild.required<Listbox>('targetlist');

    getButtonProps(direction: string) {
        switch (direction) {
            case 'moveup':
                return { ...this.buttonProps(), ...this.moveUpButtonProps() };
            case 'movetop':
                return { ...this.buttonProps(), ...this.moveTopButtonProps() };
            case 'movedown':
                return { ...this.buttonProps(), ...this.moveDownButtonProps() };
            case 'movebottom':
                return { ...this.buttonProps(), ...this.moveBottomButtonProps() };
            case 'movetotarget':
                return { ...this.buttonProps(), ...this.moveToTargetProps() };
            case 'movealltotarget':
                return { ...this.buttonProps(), ...this.moveAllToTargetProps() };
            case 'movetosource':
                return { ...this.buttonProps(), ...this.moveToSourceProps() };
            case 'movealltosource':
                return { ...this.buttonProps(), ...this.moveAllToSourceProps() };
            default:
                return this.buttonProps();
        }
    }

    get targetOptions() {
        return [...(this.target() || [])];
    }

    get sourceOptions() {
        return [...(this.source() || [])];
    }

    get moveUpAriaLabel() {
        return this.upButtonAriaLabel() ? this.upButtonAriaLabel() : this.config.translation.aria ? this.config.translation.aria.moveUp : undefined;
    }

    get moveTopAriaLabel() {
        return this.topButtonAriaLabel() ? this.topButtonAriaLabel() : this.config.translation.aria ? this.config.translation.aria.moveTop : undefined;
    }

    get moveDownAriaLabel() {
        return this.downButtonAriaLabel() ? this.downButtonAriaLabel() : this.config.translation.aria ? this.config.translation.aria.moveDown : undefined;
    }

    get moveBottomAriaLabel() {
        return this.bottomButtonAriaLabel() ? this.bottomButtonAriaLabel() : this.config.translation.aria ? this.config.translation.aria.moveDown : undefined;
    }

    get moveToTargetAriaLabel() {
        return this.rightButtonAriaLabel() ? this.rightButtonAriaLabel() : this.config.translation.aria ? this.config.translation.aria.moveToTarget : undefined;
    }

    get moveAllToTargetAriaLabel() {
        return this.allRightButtonAriaLabel() ? this.allRightButtonAriaLabel() : this.config.translation.aria ? this.config.translation.aria.moveAllToTarget : undefined;
    }

    get moveToSourceAriaLabel() {
        return this.leftButtonAriaLabel() ? this.leftButtonAriaLabel() : this.config.translation.aria ? this.config.translation.aria.moveToSource : undefined;
    }

    get moveAllToSourceAriaLabel() {
        return this.allLeftButtonAriaLabel() ? this.allLeftButtonAriaLabel() : this.config.translation.aria ? this.config.translation.aria.moveAllToSource : undefined;
    }

    get idSource() {
        return this.id + '_source';
    }

    get idTarget() {
        return this.id + '_target';
    }

    public visibleOptionsSource = signal<any[] | undefined | null>(undefined);

    public visibleOptionsTarget = signal<any[] | undefined | null>(undefined);

    selectedItemsSource = signal<any[]>([]);

    selectedItemsTarget = signal<any[]>([]);

    reorderedListElement = signal<any>(undefined);

    movedUp = signal<Nullable<boolean>>(undefined);

    movedDown = signal<Nullable<boolean>>(undefined);

    itemTouched = signal<Nullable<boolean>>(undefined);

    styleElement = signal<any>(undefined);

    id: string = uuid('pn_id_');

    filterValueSource = signal<Nullable<string>>(undefined);

    filterValueTarget = signal<Nullable<string>>(undefined);

    fromListType = signal<Nullable<number>>(undefined);

    sourceFilterOptions = computed<Nullable<PickListFilterOptions>>(() =>
        this.filterBy()
            ? {
                  filter: (value) => this.filterSource(value),
                  reset: () => this.resetSourceFilter()
              }
            : undefined
    );

    targetFilterOptions = computed<Nullable<PickListFilterOptions>>(() =>
        this.filterBy()
            ? {
                  filter: (value) => this.filterTarget(value),
                  reset: () => this.resetTargetFilter()
              }
            : undefined
    );

    readonly SOURCE_LIST: number = -1;

    readonly TARGET_LIST: number = 1;

    media = signal<MediaQueryList | null | undefined>(undefined);

    viewChanged = signal<boolean | undefined>(undefined);

    _componentStyle = inject(PickListStyle);

    mediaChangeListener = signal<VoidListener>(null);

    filterService = inject(FilterService);

    onInit() {
        if (this.responsive()) {
            this.createStyle();
            this.initMedia();
        }
    }

    /**
     * Custom item template.
     * @param {PickListItemTemplateContext} context - item context.
     * @see {@link PickListItemTemplateContext}
     * @group Templates
     */
    readonly itemTemplate = contentChild<TemplateRef<PickListItemTemplateContext>>('item', { descendants: false });

    /**
     * Custom source header template.
     * @group Templates
     */
    readonly sourceHeaderTemplate = contentChild<TemplateRef<void>>('sourceHeader', { descendants: false });

    /**
     * Custom target header template.
     * @group Templates
     */
    readonly targetHeaderTemplate = contentChild<TemplateRef<void>>('targetHeader', { descendants: false });

    /**
     * Custom source filter template.
     * @param {PickListFilterTemplateContext} context - filter context.
     * @see {@link PickListFilterTemplateContext}
     * @group Templates
     */
    readonly sourceFilterTemplate = contentChild<TemplateRef<PickListFilterTemplateContext>>('sourceFilter', { descendants: false });

    /**
     * Custom target filter template.
     * @param {PickListFilterTemplateContext} context - filter context.
     * @see {@link PickListFilterTemplateContext}
     * @group Templates
     */
    readonly targetFilterTemplate = contentChild<TemplateRef<PickListFilterTemplateContext>>('targetFilter', { descendants: false });

    /**
     * Custom empty message when source is empty template.
     * @group Templates
     */
    readonly emptyMessageSourceTemplate = contentChild<TemplateRef<void>>('emptymessagesource', { descendants: false });

    /**
     * Custom empty filter message when source is empty template.
     * @group Templates
     */
    readonly emptyFilterMessageSourceTemplate = contentChild<TemplateRef<void>>('emptyfiltermessagesource', { descendants: false });

    /**
     * Custom empty message when target is empty template.
     * @group Templates
     */
    readonly emptyMessageTargetTemplate = contentChild<TemplateRef<void>>('emptymessagetarget', { descendants: false });

    /**
     * Custom empty filter message when target is empty template.
     * @group Templates
     */
    readonly emptyFilterMessageTargetTemplate = contentChild<TemplateRef<void>>('emptyfiltermessagetarget', { descendants: false });

    /**
     * Custom move up icon template.
     * @group Templates
     */
    readonly moveUpIconTemplate = contentChild<TemplateRef<void>>('moveupicon', { descendants: false });

    /**
     * Custom move top icon template.
     * @group Templates
     */
    readonly moveTopIconTemplate = contentChild<TemplateRef<void>>('movetopicon', { descendants: false });

    /**
     * Custom move down icon template.
     * @group Templates
     */
    readonly moveDownIconTemplate = contentChild<TemplateRef<void>>('movedownicon', { descendants: false });

    /**
     * Custom move bottom icon template.
     * @group Templates
     */
    readonly moveBottomIconTemplate = contentChild<TemplateRef<void>>('movebottomicon', { descendants: false });

    /**
     * Custom move to target icon template.
     * @param {PickListTransferIconTemplateContext} context - icon context.
     * @see {@link PickListTransferIconTemplateContext}
     * @group Templates
     */
    readonly moveToTargetIconTemplate = contentChild<TemplateRef<PickListTransferIconTemplateContext>>('movetotargeticon', { descendants: false });

    /**
     * Custom move all to target icon template.
     * @param {PickListTransferIconTemplateContext} context - icon context.
     * @see {@link PickListTransferIconTemplateContext}
     * @group Templates
     */
    readonly moveAllToTargetIconTemplate = contentChild<TemplateRef<PickListTransferIconTemplateContext>>('movealltotargeticon', { descendants: false });

    /**
     * Custom move to source icon template.
     * @param {PickListTransferIconTemplateContext} context - icon context.
     * @see {@link PickListTransferIconTemplateContext}
     * @group Templates
     */
    readonly moveToSourceIconTemplate = contentChild<TemplateRef<PickListTransferIconTemplateContext>>('movetosourceicon', { descendants: false });

    /**
     * Custom move all to source icon template.
     * @param {PickListTransferIconTemplateContext} context - icon context.
     * @see {@link PickListTransferIconTemplateContext}
     * @group Templates
     */
    readonly moveAllToSourceIconTemplate = contentChild<TemplateRef<PickListTransferIconTemplateContext>>('movealltosourceicon', { descendants: false });

    /**
     * Custom target filter icon template.
     * @group Templates
     */
    readonly targetFilterIconTemplate = contentChild<TemplateRef<void>>('targetfiltericon', { descendants: false });

    /**
     * Custom source filter icon template.
     * @group Templates
     */
    readonly sourceFilterIconTemplate = contentChild<TemplateRef<void>>('sourcefiltericon', { descendants: false });

    readonly templates = contentChildren(PrimeTemplate);

    _itemTemplate = computed<TemplateRef<PickListItemTemplateContext> | undefined>(
        () =>
            this.templates()
                .filter(
                    (item) =>
                        ![
                            'emptyfiltermessagesource',
                            'emptyfiltermessagetarget',
                            'emptymessagesource',
                            'emptymessagetarget',
                            'movealltosourceicon',
                            'movealltotargeticon',
                            'movebottomicon',
                            'movedownicon',
                            'movetopicon',
                            'movetosourceicon',
                            'movetotargeticon',
                            'moveupicon',
                            'sourceFilter',
                            'sourceHeader',
                            'sourcefiltericon',
                            'targetFilter',
                            'targetHeader',
                            'targetfiltericon'
                        ].includes(item.getType())
                )
                .at(-1)?.template
    );

    _sourceHeaderTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate('sourceHeader'));

    _targetHeaderTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate('targetHeader'));

    _sourceFilterTemplate = computed<TemplateRef<PickListFilterTemplateContext> | undefined>(() => this.findTemplate('sourceFilter'));

    _targetFilterTemplate = computed<TemplateRef<PickListFilterTemplateContext> | undefined>(() => this.findTemplate('targetFilter'));

    _emptyMessageSourceTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate('emptymessagesource'));

    _emptyFilterMessageSourceTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate('emptyfiltermessagesource'));

    _emptyMessageTargetTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate('emptymessagetarget'));

    _emptyFilterMessageTargetTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate('emptyfiltermessagetarget'));

    _moveUpIconTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate('moveupicon'));

    _moveTopIconTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate('movetopicon'));

    _moveDownIconTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate('movedownicon'));

    _moveBottomIconTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate('movebottomicon'));

    _moveToTargetIconTemplate = computed<TemplateRef<PickListTransferIconTemplateContext> | undefined>(() => this.findTemplate('movetotargeticon'));

    _moveAllToTargetIconTemplate = computed<TemplateRef<PickListTransferIconTemplateContext> | undefined>(() => this.findTemplate('movealltotargeticon'));

    _moveToSourceIconTemplate = computed<TemplateRef<PickListTransferIconTemplateContext> | undefined>(() => this.findTemplate('movetosourceicon'));

    _moveAllToSourceIconTemplate = computed<TemplateRef<PickListTransferIconTemplateContext> | undefined>(() => this.findTemplate('movealltosourceicon'));

    _targetFilterIconTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate('targetfiltericon'));

    _sourceFilterIconTemplate = computed<TemplateRef<void> | undefined>(() => this.findTemplate('sourcefiltericon'));

    private findTemplate(type: string): TemplateRef<any> | undefined {
        return this.templates()
            .filter((item) => item.getType() === type)
            .at(-1)?.template;
    }

    onChangeSelection(e: ListboxChangeEvent, listType: number) {
        this.setSelectionList(listType, e.value);
        const callback = listType === this.SOURCE_LIST ? this.onSourceSelect : this.onTargetSelect;

        callback.emit({ originalEvent: e.originalEvent, items: e.value });
    }

    onSourceItemDblClick() {
        if (this.disabled()) {
            return;
        }

        this.moveRight();
        this.triggerChangeDetection();
    }

    onTargetItemDblClick() {
        if (this.disabled()) {
            return;
        }

        this.moveLeft();
        this.triggerChangeDetection();
    }

    onFilter(event: KeyboardEvent, listType: number) {
        let query = (<HTMLInputElement>event.target).value;
        if (listType === this.SOURCE_LIST) this.filterSource(query);
        else if (listType === this.TARGET_LIST) this.filterTarget(query);
    }

    filterSource(value: any = '') {
        this.filterValueSource.set(value.trim().toLocaleLowerCase(this.filterLocale()));
        this.filter(<any[]>this.source(), this.SOURCE_LIST);
        this.onSourceFilter.emit({ query: this.filterValueSource(), value: this.visibleOptionsSource() });
    }

    filterTarget(value: any = '') {
        this.filterValueTarget.set(value.trim().toLocaleLowerCase(this.filterLocale()));
        this.filter(<any[]>this.target(), this.TARGET_LIST);
        this.onTargetFilter.emit({ query: this.filterValueTarget(), value: this.visibleOptionsTarget() });
    }

    filter(data: any[], listType: number) {
        let searchFields = (<string>this.filterBy()).split(',');

        if (listType === this.SOURCE_LIST) {
            this.visibleOptionsSource.set(this.filterService.filter(data, searchFields, this.filterValueSource(), this.filterMatchMode(), this.filterLocale()));
            this.onSourceFilter.emit({ query: this.filterValueSource(), value: this.visibleOptionsSource() });
        } else if (listType === this.TARGET_LIST) {
            this.visibleOptionsTarget.set(this.filterService.filter(data, searchFields, this.filterValueTarget(), this.filterMatchMode(), this.filterLocale()));
            this.onTargetFilter.emit({ query: this.filterValueTarget(), value: this.visibleOptionsTarget() });
        }
    }

    isItemVisible(item: any, listType: number): boolean | undefined {
        if (listType == this.SOURCE_LIST) return this.isVisibleInList(<any[]>this.visibleOptionsSource(), item, <string>this.filterValueSource());
        else return this.isVisibleInList(<any[]>this.visibleOptionsTarget(), item, <string>this.filterValueTarget());
    }

    isEmpty(listType: number) {
        if (listType == this.SOURCE_LIST) return this.filterValueSource() ? !this.visibleOptionsSource()?.length : !this.source() || this.source().length === 0;
        else return this.filterValueTarget() ? !this.visibleOptionsTarget()?.length : !this.target() || this.target().length === 0;
    }

    isVisibleInList(data: any[], item: any, filterValue: string): boolean | undefined {
        if (filterValue && filterValue.trim().length) {
            for (let i = 0; i < data.length; i++) {
                if (item == data[i]) {
                    return true;
                }
            }
        } else {
            return true;
        }
    }

    onItemTouchEnd() {
        if (this.disabled()) {
            return;
        }

        this.itemTouched.set(true);
    }

    private sortByIndexInList(items: any[], list: any) {
        return items.sort((item1, item2) => findIndexInList(item1, list) - findIndexInList(item2, list));
    }

    triggerChangeDetection() {
        this.listViewTargetChild().cd.markForCheck();
        this.listViewSourceChild().cd.markForCheck();
    }

    moveUp(listElement: any, list: any[], selectedItems: any[], callback: OutputEmitterRef<any>, listType: number) {
        if (selectedItems && selectedItems.length) {
            selectedItems = this.sortByIndexInList(selectedItems, list);
            for (let i = 0; i < selectedItems.length; i++) {
                let selectedItem = selectedItems[i];
                let selectedItemIndex: number = findIndexInList(selectedItem, list);

                if (selectedItemIndex != 0) {
                    let movedItem = list[selectedItemIndex];
                    let temp = list[selectedItemIndex - 1];
                    list[selectedItemIndex - 1] = movedItem;
                    list[selectedItemIndex] = temp;
                } else {
                    break;
                }
            }

            if (this.dragdrop() && ((this.filterValueSource() && listType === this.SOURCE_LIST) || (this.filterValueTarget() && listType === this.TARGET_LIST))) this.filter(list, listType);

            this.movedUp.set(true);
            this.reorderedListElement.set(listElement);
            callback.emit({ items: selectedItems });
            this.triggerChangeDetection();
        }
    }

    moveTop(listElement: any, list: any[], selectedItems: any[], callback: OutputEmitterRef<any>, listType: number) {
        if (selectedItems && selectedItems.length) {
            selectedItems = this.sortByIndexInList(selectedItems, list);
            for (let i = 0; i < selectedItems.length; i++) {
                let selectedItem = selectedItems[i];
                let selectedItemIndex: number = findIndexInList(selectedItem, list);

                if (selectedItemIndex != 0) {
                    let movedItem = list.splice(selectedItemIndex, 1)[0];
                    list.unshift(movedItem);
                } else {
                    break;
                }
            }

            if (this.dragdrop() && ((this.filterValueSource() && listType === this.SOURCE_LIST) || (this.filterValueTarget() && listType === this.TARGET_LIST))) this.filter(list, listType);

            listElement.scrollTop = 0;
            callback.emit({ items: selectedItems });
            this.triggerChangeDetection();
        }
    }

    moveDown(listElement: any, list: any[], selectedItems: any[], callback: OutputEmitterRef<any>, listType: number) {
        if (selectedItems && selectedItems.length) {
            selectedItems = this.sortByIndexInList(selectedItems, list);
            for (let i = selectedItems.length - 1; i >= 0; i--) {
                let selectedItem = selectedItems[i];
                let selectedItemIndex: number = findIndexInList(selectedItem, list);

                if (selectedItemIndex != list.length - 1) {
                    let movedItem = list[selectedItemIndex];
                    let temp = list[selectedItemIndex + 1];
                    list[selectedItemIndex + 1] = movedItem;
                    list[selectedItemIndex] = temp;
                } else {
                    break;
                }
            }

            if (this.dragdrop() && ((this.filterValueSource() && listType === this.SOURCE_LIST) || (this.filterValueTarget() && listType === this.TARGET_LIST))) this.filter(list, listType);

            this.movedDown.set(true);
            this.reorderedListElement.set(listElement);
            callback.emit({ items: selectedItems });
            this.triggerChangeDetection();
        }
    }

    moveBottom(listElement: any, list: any[], selectedItems: any[], callback: OutputEmitterRef<any>, listType: number) {
        if (selectedItems && selectedItems.length) {
            selectedItems = this.sortByIndexInList(selectedItems, list);
            for (let i = selectedItems.length - 1; i >= 0; i--) {
                let selectedItem = selectedItems[i];
                let selectedItemIndex: number = findIndexInList(selectedItem, list);

                if (selectedItemIndex != list.length - 1) {
                    let movedItem = list.splice(selectedItemIndex, 1)[0];
                    list.push(movedItem);
                } else {
                    break;
                }
            }

            if (this.dragdrop() && ((this.filterValueSource() && listType === this.SOURCE_LIST) || (this.filterValueTarget() && listType === this.TARGET_LIST))) this.filter(list, listType);

            listElement.scrollTop = listElement.scrollHeight;
            callback.emit({ items: selectedItems });
            this.triggerChangeDetection();
        }
    }

    moveRight() {
        if (this.selectedItemsSource() && this.selectedItemsSource().length) {
            let itemsToMove = [...this.selectedItemsSource()];
            for (let i = 0; i < itemsToMove.length; i++) {
                let selectedItem = itemsToMove[i];
                if (findIndexInList(selectedItem, this.target() || []) == -1) {
                    this.target()?.push(this.source()?.splice(findIndexInList(selectedItem, this.source()), 1)[0]);

                    if (this.visibleOptionsSource()?.includes(selectedItem)) {
                        this.visibleOptionsSource()!.splice(findIndexInList(selectedItem, this.visibleOptionsSource()!), 1);
                    }
                }
            }

            this.onMoveToTarget.emit({
                items: itemsToMove
            });

            if (this.keepSelection()) {
                this.selectedItemsTarget.set([...this.selectedItemsTarget(), ...itemsToMove]);
            }

            itemsToMove = [];
            this.selectedItemsSource.set([]);

            if (this.filterValueTarget()) {
                this.filter(<any[]>this.target(), this.TARGET_LIST);
            }
            this.triggerChangeDetection();
        }
    }

    moveAllRight() {
        if (this.source()) {
            let movedItems: any = [];

            for (let i = 0; i < this.source().length; i++) {
                if (this.isItemVisible(this.source()[i], this.SOURCE_LIST)) {
                    let removedItem = this.source().splice(i, 1)[0];
                    this.target().push(removedItem);

                    movedItems.push(removedItem);
                    i--;
                }
            }
            this.onMoveAllToTarget.emit({
                items: movedItems
            });
            if (this.keepSelection()) {
                this.selectedItemsTarget.set([...this.selectedItemsTarget(), ...this.selectedItemsSource()]);
            }
            this.selectedItemsSource.set([]);

            if (this.filterValueTarget()) {
                this.filter(<any[]>this.target(), this.TARGET_LIST);
            }

            this.visibleOptionsSource.set([]);
            this.triggerChangeDetection();
        }
    }

    moveLeft() {
        if (this.selectedItemsTarget() && this.selectedItemsTarget().length) {
            let itemsToMove = [...this.selectedItemsTarget()];
            for (let i = 0; i < itemsToMove.length; i++) {
                let selectedItem = itemsToMove[i];
                if (findIndexInList(selectedItem, this.source() || []) == -1) {
                    this.source()?.push(this.target()?.splice(findIndexInList(selectedItem, this.target()), 1)[0]);

                    if (this.visibleOptionsTarget()?.includes(selectedItem)) {
                        this.visibleOptionsTarget()!.splice(findIndexInList(selectedItem, this.visibleOptionsTarget()!), 1)[0];
                    }
                }
            }
            this.onMoveToSource.emit({
                items: itemsToMove
            });
            if (this.keepSelection()) {
                this.selectedItemsSource.set([...this.selectedItemsSource(), ...itemsToMove]);
            }
            itemsToMove = [];
            this.selectedItemsTarget.set([]);

            if (this.filterValueSource()) {
                this.filter(<any[]>this.source(), this.SOURCE_LIST);
            }
            this.triggerChangeDetection();
        }
    }

    moveAllLeft() {
        if (this.target()) {
            let movedItems: any = [];

            for (let i = 0; i < this.target().length; i++) {
                if (this.isItemVisible(this.target()[i], this.TARGET_LIST)) {
                    let removedItem = this.target().splice(i, 1)[0];
                    this.source().push(removedItem);
                    movedItems.push(removedItem);
                    i--;
                }
            }
            this.onMoveAllToSource.emit({
                items: movedItems
            });
            if (this.keepSelection()) {
                this.selectedItemsSource.set([...this.selectedItemsSource(), ...this.selectedItemsTarget()]);
            }
            this.selectedItemsTarget.set([]);

            if (this.filterValueSource()) {
                this.filter(<any[]>this.source(), this.SOURCE_LIST);
            }

            this.visibleOptionsTarget.set([]);
            this.triggerChangeDetection();
        }
    }

    isSelected(item: any, selectedItems: any[]) {
        return this.findIndexInList(item, selectedItems) != -1;
    }

    findIndexInList(item: any, selectedItems: any[]): number {
        return findIndexInList(item, selectedItems);
    }

    onDrop(event: CdkDragDrop<string[]>, listType: number) {
        let isTransfer = event.previousContainer !== event.container;

        let dropIndexes = this.getDropIndexes(event.previousIndex, event.currentIndex, listType, isTransfer, event.item.data);

        if (listType === this.SOURCE_LIST) {
            if (isTransfer) {
                // Moving from target to source
                let itemsToMove: any[] = [];

                // Check if dragged item is in selected items
                if (this.selectedItemsTarget() && this.selectedItemsTarget().length > 0 && findIndexInList(event.item.data, this.selectedItemsTarget()) !== -1) {
                    // Move all selected items
                    itemsToMove = [...this.selectedItemsTarget()];
                } else {
                    // Move only the dragged item
                    itemsToMove = [event.item.data];
                }

                // Sort items by their index in target (to maintain order)
                const sortedItems = this.sortByIndexInList(itemsToMove, this.target() || []);

                // Remove all items from target
                for (let item of sortedItems) {
                    const itemIndex = findIndexInList(item, this.target() || []);
                    if (itemIndex !== -1) {
                        this.target()?.splice(itemIndex, 1);
                    }
                }

                // Add all items to source at the drop position
                for (let i = 0; i < sortedItems.length; i++) {
                    this.source()?.splice(dropIndexes.currentIndex + i, 0, sortedItems[i]);
                }

                // Clear target selection
                this.selectedItemsTarget.set([]);

                if (this.keepSelection()) {
                    this.selectedItemsSource.set([...this.selectedItemsSource(), ...itemsToMove]);
                }

                if (this.visibleOptionsTarget()) {
                    // Update visible options
                    for (let item of itemsToMove) {
                        const visibleIndex = findIndexInList(item, this.visibleOptionsTarget()!);
                        if (visibleIndex !== -1) {
                            this.visibleOptionsTarget()!.splice(visibleIndex, 1);
                        }
                    }
                }

                this.onMoveToSource.emit({ items: itemsToMove });
            } else {
                if (this.source()) {
                    moveItemInArray(this.source(), dropIndexes.previousIndex, dropIndexes.currentIndex);
                }
                this.onSourceReorder.emit({ items: [event.item.data] });
            }

            if (this.filterValueSource()) {
                this.filter(<any[]>this.source(), this.SOURCE_LIST);
            }
        } else {
            if (isTransfer) {
                // Moving from source to target
                let itemsToMove: any[] = [];

                // Check if dragged item is in selected items
                if (this.selectedItemsSource() && this.selectedItemsSource().length > 0 && findIndexInList(event.item.data, this.selectedItemsSource()) !== -1) {
                    // Move all selected items
                    itemsToMove = [...this.selectedItemsSource()];
                } else {
                    // Move only the dragged item
                    itemsToMove = [event.item.data];
                }

                // Sort items by their index in source (to maintain order)
                const sortedItems = this.sortByIndexInList(itemsToMove, this.source() || []);

                // Remove all items from source
                for (let item of sortedItems) {
                    const itemIndex = findIndexInList(item, this.source() || []);
                    if (itemIndex !== -1) {
                        this.source()?.splice(itemIndex, 1);
                    }
                }

                // Add all items to target at the drop position
                for (let i = 0; i < sortedItems.length; i++) {
                    this.target()?.splice(dropIndexes.currentIndex + i, 0, sortedItems[i]);
                }

                // Clear source selection
                this.selectedItemsSource.set([]);

                if (this.keepSelection()) {
                    this.selectedItemsTarget.set([...this.selectedItemsTarget(), ...itemsToMove]);
                }

                if (this.visibleOptionsSource()) {
                    // Update visible options
                    for (let item of itemsToMove) {
                        const visibleIndex = findIndexInList(item, this.visibleOptionsSource()!);
                        if (visibleIndex !== -1) {
                            this.visibleOptionsSource()!.splice(visibleIndex, 1);
                        }
                    }
                }

                this.onMoveToTarget.emit({ items: itemsToMove });
            } else {
                if (this.target()) {
                    moveItemInArray(this.target(), dropIndexes.previousIndex, dropIndexes.currentIndex);
                }
                this.onTargetReorder.emit({ items: [event.item.data] });
            }

            if (this.filterValueTarget()) {
                this.filter(<any[]>this.target(), this.TARGET_LIST);
            }
        }

        // Only trigger change detection for transfers, not reordering
        // Reordering modifies arrays in-place and triggerChangeDetection() would override changes
        if (isTransfer) {
            this.triggerChangeDetection();
        }
        this.cd.markForCheck();
    }

    onListFocus(event, listType) {
        this.onFocus.emit(event);
    }

    onListBlur(event, listType) {
        this.onBlur.emit(event);
    }

    getListElement(listType: number) {
        return listType === this.SOURCE_LIST ? this.listViewSourceChild().el.nativeElement : this.listViewTargetChild().el.nativeElement;
    }

    getListItems(listType: number) {
        let listElemet = this.getListElement(listType);

        return find(listElemet, 'li.p-picklist-item');
    }

    getLatestSelectedVisibleOptionIndex(visibleList: any[], selectedItems: any[]): number {
        const latestSelectedItem = [...selectedItems].reverse().find((item) => visibleList.includes(item));
        return latestSelectedItem !== undefined ? visibleList.indexOf(latestSelectedItem) : -1;
    }

    getVisibleList(listType: number) {
        if (listType === this.SOURCE_LIST) {
            return this.visibleOptionsSource()?.length ? this.visibleOptionsSource() : this.source() && this.source().length > 0 ? this.source() : null;
        }

        return this.visibleOptionsTarget()?.length ? this.visibleOptionsTarget() : this.target() && this.target().length > 0 ? this.target() : null;
    }

    setSelectionList(listType: number, selectedItems: any[]) {
        if (listType === this.SOURCE_LIST) {
            this.selectedItemsSource.set(selectedItems);
        } else {
            this.selectedItemsTarget.set(selectedItems);
        }
    }

    getDropIndexes(fromIndex: number, toIndex: number, droppedList: number, isTransfer: boolean, data: any[] | any) {
        let previousIndex, currentIndex;

        if (droppedList === this.SOURCE_LIST) {
            previousIndex = isTransfer ? (this.filterValueTarget() ? findIndexInList(data, this.target() || []) : fromIndex) : this.filterValueSource() ? findIndexInList(data, this.source() || []) : fromIndex;
            currentIndex = this.filterValueSource() ? this.findFilteredCurrentIndex(this.visibleOptionsSource() || [], toIndex, this.source() || []) : toIndex;
        } else {
            previousIndex = isTransfer ? (this.filterValueSource() ? findIndexInList(data, this.source() || []) : fromIndex) : this.filterValueTarget() ? findIndexInList(data, this.target() || []) : fromIndex;
            currentIndex = this.filterValueTarget() ? this.findFilteredCurrentIndex(this.visibleOptionsTarget() || [], toIndex, this.target() || []) : toIndex;
        }

        return { previousIndex, currentIndex };
    }

    findFilteredCurrentIndex(visibleOptions: any[], index: number, options: any) {
        if (visibleOptions.length === index) {
            let toIndex = findIndexInList(visibleOptions[index - 1], options);

            return toIndex + 1;
        } else {
            return findIndexInList(visibleOptions[index], options);
        }
    }

    resetSourceFilter() {
        this.visibleOptionsSource.set(null);
        this.filterValueSource.set(null);
        this.listViewSourceChild().resetFilter();
    }

    resetTargetFilter() {
        this.visibleOptionsTarget.set(null);
        this.filterValueTarget.set(null);
        this.listViewTargetChild().resetFilter();
    }

    resetFilter() {
        this.resetSourceFilter();
        this.resetTargetFilter();
    }

    initMedia() {
        if (isPlatformBrowser(this.platformId)) {
            this.media.set(this.document.defaultView?.matchMedia(`(max-width: ${this.breakpoint()})`) || null);
            this.viewChanged.set(this.media()?.matches || false);
            this.bindMediaChangeListener();
        }
    }

    destroyMedia() {
        this.unbindMediaChangeListener();
    }

    bindMediaChangeListener() {
        if (this.media() && !this.mediaChangeListener()) {
            this.mediaChangeListener.set(
                this.renderer.listen(this.media(), 'change', (event) => {
                    this.viewChanged.set(event.matches);

                    this.cd.markForCheck();
                })
            );
        }
    }

    unbindMediaChangeListener() {
        if (this.mediaChangeListener()) {
            this.mediaChangeListener()?.();
            this.mediaChangeListener.set(null);
        }
    }

    createStyle() {
        if (isPlatformBrowser(this.platformId)) {
            if (!this.styleElement()) {
                this.renderer.setAttribute(this.el.nativeElement.children[0], this.id, '');
                this.styleElement.set(this.renderer.createElement('style'));
                this.renderer.setAttribute(this.styleElement(), 'type', 'text/css');
                setAttribute(this.styleElement(), 'nonce', this.config?.csp()?.nonce);
                this.renderer.appendChild(this.document.head, this.styleElement());

                let innerHTML = `
                @media screen and (max-width: ${this.breakpoint()}) {
                    .p-picklist[${this.id}] {
                        flex-direction: column;
                    }

                    .p-picklist[${this.id}] .p-picklist-controls {
                        flex-direction: row;
                    }
                }`;

                this.renderer.setProperty(this.styleElement(), 'innerHTML', innerHTML);
                setAttribute(this.styleElement(), 'nonce', this.config?.csp()?.nonce);
            }
        }
    }

    sourceMoveDisabled() {
        if (this.disabled() || !this.selectedItemsSource().length) {
            return true;
        }
    }

    targetMoveDisabled() {
        if (this.disabled() || !this.selectedItemsTarget().length) {
            return true;
        }
    }

    moveRightDisabled() {
        return this.disabled() || isEmpty(this.selectedItemsSource());
    }

    moveLeftDisabled() {
        return this.disabled() || isEmpty(this.selectedItemsTarget());
    }

    moveAllRightDisabled() {
        return this.disabled() || isEmpty(this.source());
    }

    moveAllLeftDisabled() {
        return this.disabled() || isEmpty(this.target());
    }

    destroyStyle() {
        if (this.styleElement()) {
            this.renderer.removeChild(this.document.head, this.styleElement());
            this.styleElement.set(null);
            ``;
        }
    }

    onDestroy() {
        this.destroyStyle();
        this.destroyMedia();
    }
}

@NgModule({
    imports: [PickList, SharedModule],
    exports: [PickList, SharedModule]
})
export class PickListModule {}
