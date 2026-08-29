export function mapAuthErrorMessage(error: { message?: string; status?: number } | null): string {
    const message = error?.message?.toLowerCase() ?? "";

    if (message.includes("invalid login credentials") || message.includes("invalid email or password")) {
        return "Email or password is incorrect.";
    }

    if (message.includes("email not confirmed") || message.includes("email not verified")) {
        return "Please confirm your email before signing in.";
    }

    if (message.includes("user already registered")) {
        return "An account with this email already exists.";
    }

    if (message.includes("password")) {
        return "Please check your password and try again.";
    }

    if (message.includes("network") || message.includes("fetch")) {
        return "We could not reach the server. Check your connection and try again.";
    }

    return "Something went wrong. Please try again.";
}
