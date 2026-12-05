import { Injectable } from '@angular/core';
import { style } from '@openng/optimus-ui-styles/dialog';
import { BaseStyle } from '@openng/optimus-ui/base';

/* Position */
// Dialog exposes these members as signals, DynamicDialog as plain values taken from its config
const read = <T>(value: T | (() => T)): T => (typeof value === 'function' ? (value as () => T)() : value);

const inlineStyles = {
    mask: ({ instance }) => ({
        position: 'fixed',
        height: '100%',
        width: '100%',
        left: 0,
        top: 0,
        display: 'flex',
        justifyContent:
            read(instance.position) === 'left' || read(instance.position) === 'topleft' || read(instance.position) === 'bottomleft'
                ? 'flex-start'
                : read(instance.position) === 'right' || read(instance.position) === 'topright' || read(instance.position) === 'bottomright'
                  ? 'flex-end'
                  : 'center',
        alignItems:
            read(instance.position) === 'top' || read(instance.position) === 'topleft' || read(instance.position) === 'topright'
                ? 'flex-start'
                : read(instance.position) === 'bottom' || read(instance.position) === 'bottomleft' || read(instance.position) === 'bottomright'
                  ? 'flex-end'
                  : 'center',
        pointerEvents: read(instance.modal) ? 'auto' : 'none'
    }),
    root: {
        display: 'flex',
        flexDirection: 'column',
        pointerEvents: 'auto'
    }
};

const classes = {
    mask: ({ instance }) => {
        const positions = ['left', 'right', 'top', 'topleft', 'topright', 'bottom', 'bottomleft', 'bottomright'];
        const pos = positions.find((item) => item === read(instance.position));

        return ['p-dialog-mask', { 'p-overlay-mask': read(instance.modal) }, pos ? `p-dialog-${pos}` : ''];
    },
    root: ({ instance }) => [
        'p-dialog p-component',
        {
            'p-dialog-maximized': read(instance.maximizable) && read(instance.maximized)
        }
    ],
    header: 'p-dialog-header',
    title: 'p-dialog-title',
    resizeHandle: 'p-resizable-handle',
    headerActions: 'p-dialog-header-actions',
    pcMaximizeButton: 'p-dialog-maximize-button',
    pcCloseButton: 'p-dialog-close-button',
    content: () => ['p-dialog-content'],
    footer: 'p-dialog-footer'
};

@Injectable()
export class DialogStyle extends BaseStyle {
    name = 'dialog';

    style = style;

    classes = classes;

    inlineStyles = inlineStyles;
}

/**
 *
 * Dialog is a container to display content in an overlay window.
 *
 * [Live Demo](https://optimus.openng.org/dialog)
 *
 * @module dialogstyle
 *
 */
export enum DialogClasses {
    /**
     * Class name of the mask element
     */
    mask = 'p-dialog-mask',
    /**
     * Class name of the root element
     */
    root = 'p-dialog',
    /**
     * Class name of the header element
     */
    header = 'p-dialog-header',
    /**
     * Class name of the title element
     */
    title = 'p-dialog-title',
    /**
     * Class name of the header actions element
     */
    headerActions = 'p-dialog-header-actions',
    /**
     * Class name of the maximize button element
     */
    pcMaximizeButton = 'p-dialog-maximize-button',
    /**
     * Class name of the close button element
     */
    pcCloseButton = 'p-dialog-close-button',
    /**
     * Class name of the content element
     */
    content = 'p-dialog-content',
    /**
     * Class name of the footer element
     */
    footer = 'p-dialog-footer'
}

export interface DialogStyle extends BaseStyle {}
