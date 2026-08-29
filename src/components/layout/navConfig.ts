import type { AuthContext } from "@/src/features/auth/server/getAuthContext";
import type { AccountRole } from "@/src/features/auth/types";

export interface NavLink {
    href: string;
    label: string;
    activePrefix?: string;
}

export interface NavAuthState {
    isAuthenticated: boolean;
    accountType: AccountRole | null;
    displayName: string | null;
}

const SHARED_LINKS: NavLink[] = [
    { href: "/experiences", label: "Experiences" },
    { href: "/promise", label: "Promise" },
    { href: "/explore", label: "Explore" },
    { href: "/connect", label: "Connect" },
];

export const ANONYMOUS_PRIMARY_LINKS: NavLink[] = [
    { href: "/", label: "Home" },
    ...SHARED_LINKS,
];

export function getDashboardHref(accountType: AccountRole): string {
    return accountType === "cafe" ? "/dashboard/cafe" : "/dashboard/wanderer";
}

export function resolveNavAuthState(auth: AuthContext | null): NavAuthState {
    if (!auth) {
        return { isAuthenticated: false, accountType: null, displayName: null };
    }

    return {
        isAuthenticated: true,
        accountType: auth.profile?.account_type ?? null,
        displayName: auth.profile?.display_name ?? null,
    };
}

export function buildPrimaryNavLinks(state: NavAuthState): NavLink[] {
    if (!state.isAuthenticated) {
        return ANONYMOUS_PRIMARY_LINKS;
    }

    const links: NavLink[] = [];

    if (state.accountType) {
        links.push({
            href: getDashboardHref(state.accountType),
            label: "Dashboard",
            activePrefix: "/dashboard",
        });
    }

    links.push(...SHARED_LINKS);

    return links;
}

export function isNavLinkActive(pathname: string, link: NavLink): boolean {
    if (link.activePrefix) {
        return pathname === link.href || pathname.startsWith(`${link.activePrefix}/`);
    }

    return pathname === link.href;
}
