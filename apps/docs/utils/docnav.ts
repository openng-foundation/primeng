import { default as MenuData } from '@/assets/data/menu.json';

export interface DocNavLink {
    name: string;
    routerLink: string;
}

export interface DocNavContext {
    /** Menu groups leading to the page, outermost first, without the page itself. */
    trail: string[];
    current: DocNavLink;
    previous: DocNavLink | null;
    next: DocNavLink | null;
}

interface MenuNode {
    name?: string;
    routerLink?: string;
    href?: string;
    children?: MenuNode[];
}

interface FlatPage extends DocNavLink {
    trail: string[];
}

function flatten(nodes: MenuNode[], trail: string[] = []): FlatPage[] {
    return nodes.flatMap((node) => {
        const pages: FlatPage[] = [];

        if (node.routerLink && node.name) {
            pages.push({ name: node.name, routerLink: node.routerLink, trail });
        }

        if (node.children) {
            pages.push(...flatten(node.children, node.name ? [...trail, node.name] : trail));
        }

        return pages;
    });
}

// Pages in the order of the documentation menu. External links (href) are not pages of this site.
const PAGES: FlatPage[] = flatten((MenuData as { data: MenuNode[] }).data);

/**
 * Resolves where a docs page sits in the menu: its parent groups and its neighbours.
 * Returns null for routes that are not part of the menu.
 */
export function getDocNavContext(url: string): DocNavContext | null {
    const path = url.split('#')[0].split('?')[0].replace(/\/+$/, '') || '/';
    const index = PAGES.findIndex((page) => page.routerLink === path);

    if (index === -1) {
        return null;
    }

    const toLink = (page: FlatPage | undefined): DocNavLink | null => (page ? { name: page.name, routerLink: page.routerLink } : null);
    const page = PAGES[index];

    return {
        trail: page.trail,
        current: toLink(page)!,
        previous: toLink(PAGES[index - 1]),
        next: toLink(PAGES[index + 1])
    };
}
