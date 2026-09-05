"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { requestPasswordReset } from "@/src/features/auth/services/authService";
import { getAuthQueryMessage } from "@/src/features/auth/utils/authQueryMessages";
import { isValidEmail } from "@/src/features/auth/utils/validation";
import styles from "@/src/features/auth/styles/Auth.module.css";

export function ForgotPasswordForm() {
    const searchParams = useSearchParams();
    const [email, setEmail] = useState("");
    const [emailError, setEmailError] = useState<string | undefined>();
    const [formError, setFormError] = useState<string | null>(() =>
        getAuthQueryMessage(searchParams.get("auth_error"), "error"),
    );
    const [notice, setNotice] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const errorRef = useRef<HTMLParagraphElement>(null);

    useEffect(() => {
        if (formError) {
            errorRef.current?.focus();
        }
    }, [formError]);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isSubmitting) return;

        setFormError(null);
        setNotice(null);

        if (!email.trim()) {
            setEmailError("Email is required.");
            document.getElementById("forgot-email")?.focus();
            return;
        }
        if (!isValidEmail(email)) {
            setEmailError("Enter a valid email address.");
            document.getElementById("forgot-email")?.focus();
            return;
        }

        setEmailError(undefined);
        setIsSubmitting(true);
        const result = await requestPasswordReset(email);
        setIsSubmitting(false);

        if (!result.ok) {
            setFormError(result.message);
            return;
        }

        setNotice(result.message);
    }

    return (
        <div className={styles.formCard}>
            {notice ? (
                <div className={styles.form}>
                    <p className={`${styles.formStepLabel} ${styles.formIntroHeading}`}>Check your email</p>
                    <p className={styles.notice} role="status">
                        {notice}
                    </p>
                    <Link href="/login" className={styles.secondaryButton}>
                        Back to login
                    </Link>
                </div>
            ) : (
                <form className={styles.form} onSubmit={handleSubmit} noValidate>
                    <p className={`${styles.formStepLabel} ${styles.formIntroHeading}`}>Forgot password</p>

                    <div className={styles.field}>
                        <label htmlFor="forgot-email" className={styles.label}>
                            Email address
                        </label>
                        <input
                            id="forgot-email"
                            name="email"
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            className={styles.input}
                            aria-invalid={Boolean(emailError)}
                            aria-describedby={emailError ? "forgot-email-error" : undefined}
                        />
                        {emailError ? (
                            <p id="forgot-email-error" className={styles.errorText} role="alert">
                                {emailError}
                            </p>
                        ) : null}
                    </div>

                    <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
                        {isSubmitting ? "Sending…" : "Send reset link"}
                    </button>

                    {formError ? (
                        <p ref={errorRef} className={styles.formError} role="alert" tabIndex={-1}>
                            {formError}
                        </p>
                    ) : null}

                    <Link href="/login" className={styles.secondaryButton}>
                        Back to login
                    </Link>
                </form>
            )}
        </div>
    );
}
