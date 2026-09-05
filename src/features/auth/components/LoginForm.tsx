"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PasswordField } from "@/src/features/auth/components/PasswordField";
import { RoleSelector } from "@/src/features/auth/components/RoleSelector";
import { login } from "@/src/features/auth/services/authService";
import type { AccountRole } from "@/src/features/auth/types";
import { getAuthQueryMessage } from "@/src/features/auth/utils/authQueryMessages";
import { postLoginRedirectPath } from "@/src/features/auth/utils/safeAuthRedirect";
import { isValidEmail } from "@/src/features/auth/utils/validation";
import styles from "@/src/features/auth/styles/Auth.module.css";

interface LoginErrors {
    email?: string;
    password?: string;
}

export function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [role, setRole] = useState<AccountRole>("wanderer");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState<LoginErrors>({});
    const [notice, setNotice] = useState<string | null>(() =>
        getAuthQueryMessage(searchParams.get("auth_notice"), "notice"),
    );
    const [formError, setFormError] = useState<string | null>(() =>
        getAuthQueryMessage(searchParams.get("auth_error"), "error"),
    );
    const [isSubmitting, setIsSubmitting] = useState(false);
    const errorRef = useRef<HTMLParagraphElement>(null);

    useEffect(() => {
        if (formError) {
            errorRef.current?.focus();
        }
    }, [formError]);

    function validate(): LoginErrors {
        const next: LoginErrors = {};
        if (!email.trim()) next.email = "Email is required.";
        else if (!isValidEmail(email)) next.email = "Enter a valid email address.";
        if (!password) next.password = "Password is required.";
        return next;
    }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isSubmitting) return;

        setNotice(null);
        setFormError(null);

        const nextErrors = validate();
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) {
            const firstId = nextErrors.email ? "login-email" : "login-password";
            document.getElementById(firstId)?.focus();
            return;
        }

        setIsSubmitting(true);
        const result = await login({ role, email, password });
        setIsSubmitting(false);

        if (!result.ok) {
            setFormError(result.message);
            return;
        }

        const nextPath = postLoginRedirectPath(result.profile.account_type, searchParams.get("next"));
        router.push(nextPath);
        router.refresh();
    }

    return (
        <div className={styles.formCard}>
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
                <p className={`${styles.formStepLabel} ${styles.formIntroHeading}`}>Welcome back</p>

                <RoleSelector
                    name="login-role"
                    legend="Sign in as"
                    value={role}
                    onChange={setRole}
                    context="login"
                />

                <div className={styles.field}>
                    <label htmlFor="login-email" className={styles.label}>
                        Email address
                    </label>
                    <input
                        id="login-email"
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className={styles.input}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? "login-email-error" : undefined}
                    />
                    {errors.email ? (
                        <p id="login-email-error" className={styles.errorText} role="alert">
                            {errors.email}
                        </p>
                    ) : null}
                </div>

                <PasswordField
                    id="login-password"
                    label="Password"
                    value={password}
                    onChange={setPassword}
                    autoComplete="current-password"
                    error={errors.password}
                />

                <div className={styles.formToolbar}>
                    <Link href="/forgot-password" className={styles.forgotLink}>
                        Forgot password?
                    </Link>
                </div>

                <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
                    {isSubmitting ? "Checking in…" : "Log in"}
                </button>

                {formError ? (
                    <p ref={errorRef} className={styles.formError} role="alert" tabIndex={-1}>
                        {formError}
                    </p>
                ) : null}

                {notice ? (
                    <p className={styles.notice} role="status">
                        {notice}
                    </p>
                ) : null}
            </form>

            <p className={styles.footerText}>
                New to THIKANA?{" "}
                <Link href="/register" className={styles.footerLink}>
                    Create account
                </Link>
            </p>
        </div>
    );
}
