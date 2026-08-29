import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
    ANONYMOUS_PRIMARY_LINKS,
    buildPrimaryNavLinks,
    getDashboardHref,
    isNavLinkActive,
    resolveNavAuthState,
} from "@/src/components/layout/navConfig";

describe("navConfig", () => {
    it("builds anonymous primary navigation", () => {
        const links = buildPrimaryNavLinks({ isAuthenticated: false, accountType: null, displayName: null });
        assert.deepEqual(
            links.map((link) => link.label),
            ["Home", "Experiences", "Promise", "Explore", "Connect"],
        );
        assert.equal(links, ANONYMOUS_PRIMARY_LINKS);
    });

    it("builds wanderer authenticated navigation", () => {
        const links = buildPrimaryNavLinks({
            isAuthenticated: true,
            accountType: "wanderer",
            displayName: "Test Wanderer",
        });
        assert.deepEqual(links.map((link) => link.label), [
            "Dashboard",
            "Experiences",
            "Promise",
            "Explore",
            "Connect",
        ]);
        assert.equal(links[0]?.href, "/dashboard/wanderer");
    });

    it("builds cafe authenticated navigation", () => {
        const links = buildPrimaryNavLinks({
            isAuthenticated: true,
            accountType: "cafe",
            displayName: "Test Cafe",
        });
        assert.equal(links[0]?.href, "/dashboard/cafe");
    });

    it("resolves dashboard href by account type", () => {
        assert.equal(getDashboardHref("wanderer"), "/dashboard/wanderer");
        assert.equal(getDashboardHref("cafe"), "/dashboard/cafe");
    });

    it("marks dashboard active for role-specific dashboard routes", () => {
        const dashboardLink = {
            href: "/dashboard/wanderer",
            label: "Dashboard",
            activePrefix: "/dashboard",
        };
        assert.equal(isNavLinkActive("/dashboard/wanderer", dashboardLink), true);
        assert.equal(isNavLinkActive("/dashboard/cafe", dashboardLink), true);
        assert.equal(isNavLinkActive("/experiences", dashboardLink), false);
    });

    it("resolves nav auth state from server auth context", () => {
        assert.deepEqual(resolveNavAuthState(null), {
            isAuthenticated: false,
            accountType: null,
            displayName: null,
        });
        assert.deepEqual(
            resolveNavAuthState({
                userId: "user-1",
                email: "test@example.com",
                profile: {
                    id: "user-1",
                    account_type: "wanderer",
                    display_name: "Test",
                    created_at: "",
                    updated_at: "",
                },
            }),
            {
                isAuthenticated: true,
                accountType: "wanderer",
                displayName: "Test",
            },
        );
    });
});
