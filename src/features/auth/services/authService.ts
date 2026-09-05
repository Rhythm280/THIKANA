import { createClient } from "@/src/lib/supabase/client";
import type { AccountRole } from "@/src/features/auth/types";
import { mapAuthErrorMessage } from "@/src/features/auth/utils/authErrors";
import { roleMismatchMessage, rolesMatch } from "@/src/features/auth/utils/roleVerification";

export interface UserProfile {
    id: string;
    account_type: AccountRole;
    display_name: string;
    created_at: string;
    updated_at: string;
}

export interface RegisterWandererInput {
    role: "wanderer";
    email: string;
    password: string;
    fullName: string;
}

export interface RegisterCafeInput {
    role: "cafe";
    email: string;
    password: string;
    cafeName: string;
    contactName: string;
}

export type RegisterInput = RegisterWandererInput | RegisterCafeInput;

export interface LoginInput {
    role: AccountRole;
    email: string;
    password: string;
}

export type AuthSuccessResult = {
    ok: true;
    requiresEmailConfirmation: false;
    profile: UserProfile;
};

export type AuthEmailConfirmationResult = {
    ok: true;
    requiresEmailConfirmation: true;
    message: string;
};

export type AuthErrorResult = {
    ok: false;
    message: string;
};

export type AuthGenericSuccessResult = {
    ok: true;
    message: string;
};

export type RegisterResult = AuthSuccessResult | AuthEmailConfirmationResult | AuthErrorResult;
export type LoginResult = AuthSuccessResult | AuthErrorResult;
export type PasswordResetRequestResult = AuthGenericSuccessResult | AuthErrorResult;
export type PasswordUpdateResult = AuthGenericSuccessResult | AuthErrorResult;

const GENERIC_RESET_REQUEST_MESSAGE =
    "If an account exists for that email, we've sent password reset instructions.";

const GENERIC_RESEND_MESSAGE =
    "If that email still needs confirmation, we've sent another message.";

function getEmailRedirectTo(nextPath?: string): string {
    if (typeof window === "undefined") {
        return "";
    }
    const url = new URL("/auth/callback", window.location.origin);
    if (nextPath) {
        url.searchParams.set("next", nextPath);
    }
    return url.toString();
}

async function fetchProfile(userId: string): Promise<UserProfile | null> {
    const supabase = createClient();
    const { data, error } = await supabase
        .from("profiles")
        .select("id, account_type, display_name, created_at, updated_at")
        .eq("id", userId)
        .maybeSingle();

    if (error || !data) {
        return null;
    }

    return data as UserProfile;
}

function buildRegistrationMetadata(input: RegisterInput): Record<string, string> {
    if (input.role === "wanderer") {
        return {
            account_type: "wanderer",
            full_name: input.fullName.trim(),
        };
    }

    return {
        account_type: "cafe",
        cafe_name: input.cafeName.trim(),
        contact_person_name: input.contactName.trim(),
    };
}

export async function register(input: RegisterInput): Promise<RegisterResult> {
    const supabase = createClient();

    const { data, error } = await supabase.auth.signUp({
        email: input.email.trim(),
        password: input.password,
        options: {
            emailRedirectTo: getEmailRedirectTo("/"),
            data: buildRegistrationMetadata(input),
        },
    });

    if (error) {
        return { ok: false, message: mapAuthErrorMessage(error) };
    }

    if (!data.user) {
        return { ok: false, message: "Registration could not be completed. Please try again." };
    }

    if (!data.session) {
        return {
            ok: true,
            requiresEmailConfirmation: true,
            message: "Check your email to confirm your account.",
        };
    }

    const profile = await fetchProfile(data.user.id);
    if (!profile) {
        await supabase.auth.signOut();
        return {
            ok: false,
            message: "Your account was created but the profile could not be loaded. Please contact support.",
        };
    }

    return {
        ok: true,
        requiresEmailConfirmation: false,
        profile,
    };
}

export async function resendConfirmationEmail(email: string): Promise<AuthGenericSuccessResult | AuthErrorResult> {
    const supabase = createClient();
    const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim(),
        options: {
            emailRedirectTo: getEmailRedirectTo("/"),
        },
    });

    if (error) {
        const mapped = mapAuthErrorMessage(error);
        if (mapped.includes("Too many email requests")) {
            return { ok: false, message: mapped };
        }
        if (mapped.includes("could not reach")) {
            return { ok: false, message: mapped };
        }
        return { ok: true, message: GENERIC_RESEND_MESSAGE };
    }

    return { ok: true, message: GENERIC_RESEND_MESSAGE };
}

export async function login(input: LoginInput): Promise<LoginResult> {
    const supabase = createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
        email: input.email.trim(),
        password: input.password,
    });

    if (error) {
        return { ok: false, message: mapAuthErrorMessage(error) };
    }

    if (!data.user) {
        return { ok: false, message: "Sign in could not be completed. Please try again." };
    }

    const profile = await fetchProfile(data.user.id);
    if (!profile) {
        await supabase.auth.signOut();
        return {
            ok: false,
            message: "Your account profile could not be found. Please contact support.",
        };
    }

    if (!rolesMatch(input.role, profile.account_type)) {
        await supabase.auth.signOut();
        return {
            ok: false,
            message: roleMismatchMessage(profile.account_type),
        };
    }

    return {
        ok: true,
        requiresEmailConfirmation: false,
        profile,
    };
}

export async function requestPasswordReset(email: string): Promise<PasswordResetRequestResult> {
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: getEmailRedirectTo("/reset-password"),
    });

    if (error) {
        const mapped = mapAuthErrorMessage(error);
        if (mapped.includes("Too many email requests") || mapped.includes("could not reach")) {
            return { ok: false, message: mapped };
        }
        return { ok: true, message: GENERIC_RESET_REQUEST_MESSAGE };
    }

    return { ok: true, message: GENERIC_RESET_REQUEST_MESSAGE };
}

export async function updatePassword(password: string): Promise<PasswordUpdateResult> {
    const supabase = createClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
        return {
            ok: false,
            message: "This password-reset link is invalid or has expired.",
        };
    }

    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
        return { ok: false, message: mapAuthErrorMessage(error) };
    }

    await supabase.auth.signOut();

    return {
        ok: true,
        message: "Your password has been updated. Sign in with your new password.",
    };
}
