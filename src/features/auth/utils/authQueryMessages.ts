export const AUTH_QUERY_MESSAGES = {
    verification_failed:
        "We couldn't verify that link. It may have expired. Please try again.",
    recovery_failed: "This password-reset link is invalid or has expired.",
    password_updated: "Your password has been updated. Sign in with your new password.",
} as const;

export type AuthQueryCode = keyof typeof AUTH_QUERY_MESSAGES;

export function getAuthQueryMessage(
    code: string | null | undefined,
    kind: "error" | "notice",
): string | null {
    if (!code) return null;

    if (kind === "error" && (code === "verification_failed" || code === "recovery_failed")) {
        return AUTH_QUERY_MESSAGES[code];
    }

    if (kind === "notice" && code === "password_updated") {
        return AUTH_QUERY_MESSAGES.password_updated;
    }

    return null;
}
