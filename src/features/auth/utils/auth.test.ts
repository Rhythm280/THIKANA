import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mapAuthErrorMessage } from "@/src/features/auth/utils/authErrors";
import { getAuthQueryMessage } from "@/src/features/auth/utils/authQueryMessages";
import { roleMismatchMessage, rolesMatch } from "@/src/features/auth/utils/roleVerification";
import {
    dashboardPathForRole,
    isPasswordRecoveryPath,
    postLoginRedirectPath,
    resolveAuthRedirectPath,
} from "@/src/features/auth/utils/safeAuthRedirect";
import { isValidEmail, isValidPassword, passwordsMatch } from "@/src/features/auth/utils/validation";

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
        assert.equal(
            mapAuthErrorMessage({ code: "invalid_credentials" }),
            "Email or password is incorrect.",
        );
    });

    it("maps unconfirmed email", () => {
        assert.equal(
            mapAuthErrorMessage({ message: "Email not confirmed" }),
            "Please confirm your email before signing in.",
        );
        assert.equal(
            mapAuthErrorMessage({ code: "email_not_confirmed" }),
            "Please confirm your email before signing in.",
        );
    });

    it("maps email send rate limits by code and status", () => {
        assert.equal(
            mapAuthErrorMessage({ code: "over_email_send_rate_limit" }),
            "Too many email requests were made. Please wait a little before trying again.",
        );
        assert.equal(
            mapAuthErrorMessage({ status: 429 }),
            "Too many email requests were made. Please wait a little before trying again.",
        );
        assert.equal(
            mapAuthErrorMessage({ message: "email rate limit exceeded" }),
            "Too many email requests were made. Please wait a little before trying again.",
        );
    });

    it("maps expired recovery/session codes", () => {
        assert.equal(
            mapAuthErrorMessage({ code: "otp_expired" }),
            "This link is invalid or has expired. Please request a new one.",
        );
        assert.equal(
            mapAuthErrorMessage({ code: "flow_state_expired" }),
            "This link is invalid or has expired. Please request a new one.",
        );
    });

    it("maps weak passwords without exposing provider details", () => {
        assert.equal(
            mapAuthErrorMessage({ code: "weak_password" }),
            "Please choose a stronger password of at least 8 characters.",
        );
    });

    it("maps network failures", () => {
        assert.equal(
            mapAuthErrorMessage({ message: "Failed to fetch" }),
            "We could not reach the server. Check your connection and try again.",
        );
    });

    it("falls back to a generic message", () => {
        assert.equal(mapAuthErrorMessage({ message: "something else" }), "Something went wrong. Please try again.");
    });
});

describe("resolveAuthRedirectPath", () => {
    it("allows known local auth destinations", () => {
        assert.equal(resolveAuthRedirectPath("/reset-password"), "/reset-password");
        assert.equal(resolveAuthRedirectPath("/dashboard/wanderer"), "/dashboard/wanderer");
        assert.equal(resolveAuthRedirectPath("/dashboard/cafe"), "/dashboard/cafe");
        assert.equal(resolveAuthRedirectPath("/connect"), "/connect");
    });

    it("rejects open redirects and protocol-relative URLs", () => {
        assert.equal(resolveAuthRedirectPath("https://evil.example"), "/");
        assert.equal(resolveAuthRedirectPath("//evil.example"), "/");
        assert.equal(resolveAuthRedirectPath("/\\evil.example"), "/");
        assert.equal(resolveAuthRedirectPath("/login?next=https://evil.example"), "/login");
        assert.equal(resolveAuthRedirectPath("/unknown-place"), "/");
        assert.equal(resolveAuthRedirectPath("/%2f%2fevil.example"), "/");
    });
});

describe("postLoginRedirectPath", () => {
    it("sends each role to its dashboard by default", () => {
        assert.equal(dashboardPathForRole("wanderer"), "/dashboard/wanderer");
        assert.equal(dashboardPathForRole("cafe"), "/dashboard/cafe");
        assert.equal(postLoginRedirectPath("wanderer"), "/dashboard/wanderer");
        assert.equal(postLoginRedirectPath("cafe", "/"), "/dashboard/cafe");
        assert.equal(postLoginRedirectPath("wanderer", "/login"), "/dashboard/wanderer");
    });

    it("returns only allowlisted intended paths", () => {
        assert.equal(postLoginRedirectPath("wanderer", "/connect"), "/connect");
        assert.equal(postLoginRedirectPath("cafe", "/dashboard/cafe"), "/dashboard/cafe");
        assert.equal(postLoginRedirectPath("wanderer", "https://evil.example"), "/dashboard/wanderer");
    });
});

describe("isPasswordRecoveryPath", () => {
    it("identifies the reset route only", () => {
        assert.equal(isPasswordRecoveryPath("/reset-password"), true);
        assert.equal(isPasswordRecoveryPath("/forgot-password"), false);
    });
});

describe("auth query messages", () => {
    it("maps public callback failure codes only", () => {
        assert.equal(
            getAuthQueryMessage("verification_failed", "error"),
            "We couldn't verify that link. It may have expired. Please try again.",
        );
        assert.equal(
            getAuthQueryMessage("recovery_failed", "error"),
            "This password-reset link is invalid or has expired.",
        );
        assert.equal(
            getAuthQueryMessage("password_updated", "notice"),
            "Your password has been updated. Sign in with your new password.",
        );
        assert.equal(getAuthQueryMessage("verification_failed", "notice"), null);
        assert.equal(getAuthQueryMessage("something_internal", "error"), null);
    });
});

describe("auth field validation", () => {
    it("validates email, password length, and confirmation", () => {
        assert.equal(isValidEmail("ada@example.com"), true);
        assert.equal(isValidEmail("not-an-email"), false);
        assert.equal(isValidPassword("1234567"), false);
        assert.equal(isValidPassword("12345678"), true);
        assert.equal(passwordsMatch("secret123", "secret123"), true);
        assert.equal(passwordsMatch("secret123", "other"), false);
    });
});
