const originalStyles = new WeakMap<HTMLElement, { display?: string; visibility?: string; maxHeight?: string; overflow?: string }>();

type HideStrategy = 'display' | 'visibility';

/**
 * Marks an element whose hidden styles were written during server rendering.
 * After hydration those inline styles are not the original styles of the element.
 */
const SERVER_HIDDEN_ATTRIBUTE = 'data-p-motion-hidden';

export function applyHiddenStyles(element: HTMLElement, strategy: HideStrategy, isServer = false) {
    if (!element) return;

    if (!originalStyles.has(element)) {
        // Hidden styles left by the server are not the original styles, restoring them would keep the element hidden.
        originalStyles.set(
            element,
            element.hasAttribute(SERVER_HIDDEN_ATTRIBUTE)
                ? {}
                : {
                      display: element.style.display,
                      visibility: element.style.visibility,
                      maxHeight: element.style.maxHeight,
                      overflow: element.style.overflow
                  }
        );
    }

    isServer ? element.setAttribute(SERVER_HIDDEN_ATTRIBUTE, '') : element.removeAttribute(SERVER_HIDDEN_ATTRIBUTE);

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

    const original = originalStyles.get(element) ?? element.style;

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
