"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PasswordField } from "@/src/features/auth/components/PasswordField";
import { RoleSelector } from "@/src/features/auth/components/RoleSelector";
import { login } from "@/src/features/auth/services/authService";
import type { AccountRole } from "@/src/features/auth/types";
import { isValidEmail } from "@/src/features/auth/utils/validation";
import styles from "@/src/features/auth/styles/Auth.module.css";

interface LoginErrors {
    email?: string;
    password?: string;
}

export function LoginForm() {
    const router = useRouter();
    const [role, setRole] = useState<AccountRole>("wanderer");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const [errors, setErrors] = useState<LoginErrors>({});
    const [notice, setNotice] = useState<string | null>(null);
    const [formError, setFormError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    function validate(): LoginErrors {
        const next: LoginErrors = {};
        if (!email.trim()) next.email = "Email is required.";
        else if (!isValidEmail(email)) next.email = "Enter a valid email address.";
        if (!password) next.password = "Password is required.";
        return next;
    }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setNotice(null);
        setFormError(null);

        const nextErrors = validate();
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setIsSubmitting(true);
        const result = await login({ role, email, password });
        setIsSubmitting(false);
        void rememberMe;

        if (!result.ok) {
            setFormError(result.message);
            return;
        }

        router.push("/");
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

                <div className={styles.checkboxRow}>
                    <input
                        id="login-remember"
                        type="checkbox"
                        className={styles.checkbox}
                        checked={rememberMe}
                        onChange={(event) => setRememberMe(event.target.checked)}
                    />
                    <label htmlFor="login-remember">Remember me</label>
                </div>

                <span className={styles.forgotLink} aria-disabled="true" title="Password reset coming soon">
                    Forgot password?
                </span>

                <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
                    {isSubmitting ? "Checking in…" : "Log in"}
                </button>

                {formError ? (
                    <p className={styles.formError} role="alert">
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
