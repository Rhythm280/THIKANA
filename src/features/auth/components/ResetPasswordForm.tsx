"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PasswordField } from "@/src/features/auth/components/PasswordField";
import { InvalidResetState } from "@/src/features/auth/components/InvalidResetState";
import { updatePassword } from "@/src/features/auth/services/authService";
import { isValidPassword, passwordsMatch } from "@/src/features/auth/utils/validation";
import styles from "@/src/features/auth/styles/Auth.module.css";

interface ResetErrors {
    password?: string;
    confirmPassword?: string;
}

type ResetView = "form" | "invalid" | "success";

export function ResetPasswordForm() {
    const [view, setView] = useState<ResetView>("form");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errors, setErrors] = useState<ResetErrors>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const errorRef = useRef<HTMLParagraphElement>(null);

    useEffect(() => {
        if (formError) {
            errorRef.current?.focus();
        }
    }, [formError]);

    function validate(): ResetErrors {
        const next: ResetErrors = {};
        if (!isValidPassword(password)) next.password = "Password must be at least 8 characters.";
        if (!confirmPassword) next.confirmPassword = "Please confirm your password.";
        else if (!passwordsMatch(password, confirmPassword)) {
            next.confirmPassword = "Passwords do not match.";
        }
        return next;
    }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isSubmitting) return;

        setFormError(null);
        const nextErrors = validate();
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) {
            const firstId = nextErrors.password ? "reset-password" : "reset-confirm-password";
            document.getElementById(firstId)?.focus();
            return;
        }

        setIsSubmitting(true);
        const result = await updatePassword(password);
        setIsSubmitting(false);

        if (!result.ok) {
            if (result.message.includes("invalid or has expired")) {
                setView("invalid");
                return;
            }
            setFormError(result.message);
            return;
        }

        setNotice(result.message);
        setView("success");
    }

    if (view === "invalid") {
        return <InvalidResetState />;
    }

    if (view === "success") {
        return (
            <div className={styles.formCard}>
                <div className={styles.form}>
                    <p className={`${styles.formStepLabel} ${styles.formIntroHeading}`}>Password updated</p>
                    <p className={styles.notice} role="status">
                        {notice}
                    </p>
                    <Link href="/login?auth_notice=password_updated" className={styles.submitButton}>
                        Continue to login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.formCard}>
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
                <p className={`${styles.formStepLabel} ${styles.formIntroHeading}`}>Choose a new password</p>

                <PasswordField
                    id="reset-password"
                    label="New password"
                    value={password}
                    onChange={setPassword}
                    autoComplete="new-password"
                    error={errors.password}
                    describedBy="reset-password-hint"
                />
                <p id="reset-password-hint" className={styles.roleDescription}>
                    At least 8 characters.
                </p>

                <PasswordField
                    id="reset-confirm-password"
                    label="Confirm new password"
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    autoComplete="new-password"
                    error={errors.confirmPassword}
                />

                <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
                    {isSubmitting ? "Updating…" : "Update password"}
                </button>

                {formError ? (
                    <p ref={errorRef} className={styles.formError} role="alert" tabIndex={-1}>
                        {formError}
                    </p>
                ) : null}
            </form>
        </div>
    );
}
