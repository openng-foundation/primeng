import getHiddenElementOuterHeight from './getHiddenElementOuterHeight';
import getHiddenElementOuterWidth from './getHiddenElementOuterWidth';
import getOuterHeight from './getOuterHeight';
import getOuterWidth from './getOuterWidth';
import getViewport from './getViewport';

export default function nestedPosition(element: HTMLElement, level: number): void {
    if (element) {
        const parentItem = element.parentElement;
        // viewport-relative, like getViewport(): a document offset (getOffset) would add the page scroll
        // and misplace the submenu as soon as the page is scrolled horizontally
        const parentLeft = parentItem?.getBoundingClientRect().left ?? 0;
        const viewport = getViewport();
        const sublistWidth = element.offsetParent ? element.offsetWidth : getHiddenElementOuterWidth(element);
        const sublistHeight = element.offsetParent ? element.offsetHeight : getHiddenElementOuterHeight(element);
        const itemOuterWidth = getOuterWidth(parentItem?.children?.[0]);
        const itemOuterHeight = getOuterHeight(parentItem?.children?.[0] as HTMLElement);

        let left: string = '';
        let top: string = '';

        if (parentLeft + itemOuterWidth + sublistWidth > viewport.width) {
            if (parentLeft < sublistWidth) {
                // for too small screens
                if (level % 2 === 1) {
                    left = parentLeft ? '-' + parentLeft + 'px' : '100%';
                } else if (level % 2 === 0) {
                    left = viewport.width - sublistWidth - parentLeft + 'px';
                }
            } else {
                left = '-100%';
            }
        } else {
            left = '100%';
        }

        // getBoundingClientRect returns a top position from the current visible viewport area
        if (element.getBoundingClientRect().top + itemOuterHeight + sublistHeight > viewport.height) {
            top = `-${sublistHeight - itemOuterHeight}px`;
        } else {
            top = '0px';
        }

        element.style.top = top;
        element.style.insetInlineStart = left;
    }
}
