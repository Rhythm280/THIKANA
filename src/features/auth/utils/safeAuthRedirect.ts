import type { AccountRole } from "@/src/features/auth/types";

const AUTH_SAFE_PATHS = new Set([
    "/",
    "/connect",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/dashboard/wanderer",
    "/dashboard/cafe",
]);

const POST_LOGIN_SKIP_PATHS = new Set([
    "/",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
]);

export function resolveAuthRedirectPath(next: string | null | undefined): string {
    if (!next || !next.startsWith("/") || next.startsWith("//")) {
        return "/";
    }

    const pathname = next.split("?")[0]?.split("#")[0] ?? "/";

    if (
        pathname.includes("\\") ||
        pathname.includes("://") ||
        pathname.includes("%2f") ||
        pathname.includes("%2F") ||
        pathname.includes("%5c") ||
        pathname.includes("%5C")
    ) {
        return "/";
    }

    if (!AUTH_SAFE_PATHS.has(pathname)) {
        return "/";
    }

    return pathname;
}

export function isPasswordRecoveryPath(path: string): boolean {
    return path === "/reset-password";
}

export function dashboardPathForRole(role: AccountRole): string {
    return role === "cafe" ? "/dashboard/cafe" : "/dashboard/wanderer";
}

export function postLoginRedirectPath(role: AccountRole, next?: string | null): string {
    const safe = resolveAuthRedirectPath(next);
    if (next && !POST_LOGIN_SKIP_PATHS.has(safe)) {
        return safe;
    }
    return dashboardPathForRole(role);
}
