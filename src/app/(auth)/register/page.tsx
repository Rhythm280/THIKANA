import type { Metadata } from "next";
import { AuthShell } from "@/src/features/auth/components/AuthShell";
import { RegisterForm } from "@/src/features/auth/components/RegisterForm";

export const metadata: Metadata = {
    title: "Create account — THIKANA",
    description: "Join THIKANA as a wanderer or register your café.",
};

export default function RegisterPage() {
    return (
        <AuthShell alternateHref="/login" alternateLabel="Sign in" variant="register">
            <RegisterForm />
        </AuthShell>
    );
}
