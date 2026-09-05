import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/src/features/auth/components/AuthShell";
import { ForgotPasswordForm } from "@/src/features/auth/components/ForgotPasswordForm";

export const metadata: Metadata = {
    title: "Forgot password — THIKANA",
    description: "Request a THIKANA password reset email.",
};

export default function ForgotPasswordPage() {
    return (
        <AuthShell alternateHref="/login" alternateLabel="Sign in" variant="recovery">
            <Suspense>
                <ForgotPasswordForm />
            </Suspense>
        </AuthShell>
    );
}
