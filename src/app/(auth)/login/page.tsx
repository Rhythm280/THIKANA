import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/src/features/auth/components/AuthShell";
import { LoginForm } from "@/src/features/auth/components/LoginForm";

export const metadata: Metadata = {
    title: "Sign in — THIKANA",
    description: "Sign in to THIKANA as a wanderer or café host.",
};

export default function LoginPage() {
    return (
        <AuthShell alternateHref="/register" alternateLabel="Join THIKANA" variant="login">
            <Suspense>
                <LoginForm />
            </Suspense>
        </AuthShell>
    );
}
