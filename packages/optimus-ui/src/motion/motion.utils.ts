type HideStrategy = 'display' | 'visibility';

type OriginalStyles = { display?: string; visibility?: string; maxHeight?: string; overflow?: string };

const originalStyles = new WeakMap<HTMLElement, OriginalStyles>();

/**
 * Marks an element whose hidden styles were written during server rendering and carries the styles it had before.
 * After hydration the inline styles of such an element are not its original styles.
 */
const SERVER_HIDDEN_ATTRIBUTE = 'data-p-motion-hidden';

/**
 * Reads the original styles recorded by the server, or `undefined` when the element was not hidden by the server.
 */
function getServerOriginalStyles(element: HTMLElement): OriginalStyles | undefined {
    const value = element.getAttribute(SERVER_HIDDEN_ATTRIBUTE);

    if (value === null) return undefined;

    try {
        return (value && JSON.parse(value)) || {};
    } catch {
        return {};
    }
}

function getInlineStyles(element: HTMLElement): OriginalStyles {
    const { display, visibility, maxHeight, overflow } = element.style;

    return { display, visibility, maxHeight, overflow };
}

export function applyHiddenStyles(element: HTMLElement, strategy: HideStrategy, isServer = false) {
    if (!element) return;

    if (!originalStyles.has(element)) {
        // Hidden styles left by the server are not the original styles, restoring them would keep the element hidden.
        originalStyles.set(element, getServerOriginalStyles(element) ?? getInlineStyles(element));
    }

    isServer ? element.setAttribute(SERVER_HIDDEN_ATTRIBUTE, JSON.stringify(originalStyles.get(element))) : element.removeAttribute(SERVER_HIDDEN_ATTRIBUTE);

    switch (strategy) {
        case 'display':
            element.style.display = 'none';
            break;
        case 'visibility':
            element.style.visibility = 'hidden';
            element.style.maxHeight = '0';
            element.style.overflow = 'hidden';
            break;
    }
}

export function resetStyles(element: HTMLElement, strategy: HideStrategy) {
    if (!element) return;

    // An element hidden by the server can be shown before the browser ever hid it, so its originals are still on the marker.
    const original = originalStyles.get(element) ?? getServerOriginalStyles(element) ?? element.style;

    switch (strategy) {
        case 'display':
            element.style.display = original?.display || '';
            break;
        case 'visibility':
            element.style.visibility = original?.visibility || '';
            element.style.maxHeight = original?.maxHeight || '';
            element.style.overflow = original?.overflow || '';
            break;
    }

    originalStyles.delete(element);
    element.removeAttribute(SERVER_HIDDEN_ATTRIBUTE);
}
