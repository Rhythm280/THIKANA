import { cookies } from "next/headers";

export const PASSWORD_RECOVERY_COOKIE = "thikana_pw_recovery";

export function passwordRecoveryCookieOptions(secure: boolean) {
    return {
        httpOnly: true,
        sameSite: "lax" as const,
        secure,
        path: "/",
        maxAge: 15 * 60,
    };
}

export async function hasPasswordRecoveryMarker(): Promise<boolean> {
    const store = await cookies();
    return store.get(PASSWORD_RECOVERY_COOKIE)?.value === "1";
}
