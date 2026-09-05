import { NextResponse } from "next/server";
import { createClient } from "@/src/lib/supabase/server";
import {
    PASSWORD_RECOVERY_COOKIE,
    passwordRecoveryCookieOptions,
} from "@/src/features/auth/utils/passwordRecoveryCookie";
import {
    isPasswordRecoveryPath,
    resolveAuthRedirectPath,
} from "@/src/features/auth/utils/safeAuthRedirect";

export async function GET(request: Request) {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get("code");
    const nextPath = resolveAuthRedirectPath(requestUrl.searchParams.get("next"));
    const recoveryFlow = isPasswordRecoveryPath(nextPath);

    if (code) {
        const supabase = await createClient();
        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (!error) {
            const response = NextResponse.redirect(new URL(nextPath, requestUrl.origin));
            if (recoveryFlow) {
                response.cookies.set(
                    PASSWORD_RECOVERY_COOKIE,
                    "1",
                    passwordRecoveryCookieOptions(requestUrl.protocol === "https:"),
                );
            }
            return response;
        }
    }

    if (recoveryFlow) {
        return NextResponse.redirect(
            new URL("/forgot-password?auth_error=recovery_failed", requestUrl.origin),
        );
    }

    return NextResponse.redirect(
        new URL("/login?auth_error=verification_failed", requestUrl.origin),
    );
}
