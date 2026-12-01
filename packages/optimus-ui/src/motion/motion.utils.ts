const originalStyles = new WeakMap<HTMLElement, { display?: string; visibility?: string; maxHeight?: string; overflow?: string }>();

type HideStrategy = 'display' | 'visibility';

/**
 * Whether the inline styles of the element are the ones written by `applyHiddenStyles`.
 * This is the case for an element that was rendered hidden on the server and reused during hydration.
 */
function hasHiddenStyles(element: HTMLElement, strategy: HideStrategy): boolean {
    const { display, visibility, maxHeight, overflow } = element.style;

    return strategy === 'display' ? display === 'none' : visibility === 'hidden' && parseFloat(maxHeight) === 0 && overflow === 'hidden';
}

export function applyHiddenStyles(element: HTMLElement, strategy: HideStrategy) {
    if (!element) return;

    if (!originalStyles.has(element)) {
        // Hidden styles left by the server are not the original styles, restoring them would keep the element hidden.
        originalStyles.set(
            element,
            hasHiddenStyles(element, strategy)
                ? {}
                : {
                      display: element.style.display,
                      visibility: element.style.visibility,
                      maxHeight: element.style.maxHeight,
                      overflow: element.style.overflow
                  }
        );
    }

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
}
