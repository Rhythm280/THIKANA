import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mapAuthErrorMessage } from "@/src/features/auth/utils/authErrors";
import { roleMismatchMessage, rolesMatch } from "@/src/features/auth/utils/roleVerification";

describe("roleVerification", () => {
    it("matches identical roles", () => {
        assert.equal(rolesMatch("wanderer", "wanderer"), true);
        assert.equal(rolesMatch("cafe", "cafe"), true);
    });

    it("rejects mismatched roles", () => {
        assert.equal(rolesMatch("wanderer", "cafe"), false);
        assert.equal(rolesMatch("cafe", "wanderer"), false);
    });

    it("returns canonical role mismatch messages", () => {
        assert.equal(roleMismatchMessage("wanderer"), "This account is registered as a Wanderer.");
        assert.equal(roleMismatchMessage("cafe"), "This account is registered as a Café.");
    });
});

describe("mapAuthErrorMessage", () => {
    it("maps invalid credentials", () => {
        assert.equal(
            mapAuthErrorMessage({ message: "Invalid login credentials" }),
            "Email or password is incorrect.",
        );
    });

    it("maps unconfirmed email", () => {
        assert.equal(
            mapAuthErrorMessage({ message: "Email not confirmed" }),
            "Please confirm your email before signing in.",
        );
    });

    it("falls back to a generic message", () => {
        assert.equal(mapAuthErrorMessage({ message: "something else" }), "Something went wrong. Please try again.");
    });
});
