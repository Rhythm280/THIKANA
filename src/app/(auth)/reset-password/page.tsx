import type { Metadata } from "next";
import { AuthShell } from "@/src/features/auth/components/AuthShell";
import { InvalidResetState } from "@/src/features/auth/components/InvalidResetState";
import { ResetPasswordForm } from "@/src/features/auth/components/ResetPasswordForm";
import { getAuthContext } from "@/src/features/auth/server/getAuthContext";
import { hasPasswordRecoveryMarker } from "@/src/features/auth/utils/passwordRecoveryCookie";

export const metadata: Metadata = {
    title: "Reset password — THIKANA",
    description: "Choose a new THIKANA password.",
};

export default async function ResetPasswordPage() {
    const auth = await getAuthContext();
    const recoveryMarker = await hasPasswordRecoveryMarker();
    const canReset = Boolean(auth?.userId) && recoveryMarker;

    return (
        <AuthShell alternateHref="/login" alternateLabel="Sign in" variant="recovery">
            {canReset ? <ResetPasswordForm /> : <InvalidResetState />}
        </AuthShell>
    );
}
