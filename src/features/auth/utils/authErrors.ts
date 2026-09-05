export interface AuthErrorLike {
    message?: string;
    status?: number;
    code?: string;
}

const RATE_LIMIT_CODES = new Set([
    "over_email_send_rate_limit",
    "over_request_rate_limit",
    "over_sms_send_rate_limit",
]);

const RATE_LIMIT_MESSAGE =
    "Too many email requests were made. Please wait a little before trying again.";

export function mapAuthErrorMessage(error: AuthErrorLike | null): string {
    const code = error?.code?.toLowerCase() ?? "";
    const message = error?.message?.toLowerCase() ?? "";
    const status = error?.status;

    if (RATE_LIMIT_CODES.has(code) || status === 429 || message.includes("rate limit")) {
        return RATE_LIMIT_MESSAGE;
    }

    if (code === "invalid_credentials" || message.includes("invalid login credentials") || message.includes("invalid email or password")) {
        return "Email or password is incorrect.";
    }

    if (code === "email_not_confirmed" || message.includes("email not confirmed") || message.includes("email not verified")) {
        return "Please confirm your email before signing in.";
    }

    if (
        code === "email_exists" ||
        code === "user_already_exists" ||
        message.includes("user already registered")
    ) {
        return "An account with this email already exists.";
    }

    if (code === "weak_password" || (message.includes("password") && message.includes("weak"))) {
        return "Please choose a stronger password of at least 8 characters.";
    }

    if (code === "same_password") {
        return "Please choose a password that is different from your current one.";
    }

    if (
        code === "otp_expired" ||
        code === "flow_state_expired" ||
        code === "flow_state_not_found" ||
        code === "session_expired" ||
        code === "session_not_found"
    ) {
        return "This link is invalid or has expired. Please request a new one.";
    }

    if (message.includes("network") || message.includes("fetch") || code === "request_timeout") {
        return "We could not reach the server. Check your connection and try again.";
    }

    if (message.includes("password") && !message.includes("reset")) {
        return "Please check your password and try again.";
    }

    return "Something went wrong. Please try again.";
}
