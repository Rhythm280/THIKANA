"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ROLE_CONFIG } from "@/src/features/auth/constants";
import { PasswordField } from "@/src/features/auth/components/PasswordField";
import { RoleSelector } from "@/src/features/auth/components/RoleSelector";
import { register, resendConfirmationEmail } from "@/src/features/auth/services/authService";
import type { AccountRole } from "@/src/features/auth/types";
import { dashboardPathForRole } from "@/src/features/auth/utils/safeAuthRedirect";
import { isValidEmail, isValidPassword, passwordsMatch } from "@/src/features/auth/utils/validation";
import styles from "@/src/features/auth/styles/Auth.module.css";

interface RegisterErrors {
    role?: string;
    fullName?: string;
    cafeName?: string;
    contactName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
}

export function RegisterForm() {
    const router = useRouter();
    const [step, setStep] = useState<1 | 2>(1);
    const [role, setRole] = useState<AccountRole>("wanderer");
    const [fullName, setFullName] = useState("");
    const [cafeName, setCafeName] = useState("");
    const [contactName, setContactName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errors, setErrors] = useState<RegisterErrors>({});
    const [notice, setNotice] = useState<string | null>(null);
    const [formError, setFormError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);

    const copy = ROLE_CONFIG[role];

    function validateStepOne(): RegisterErrors {
        const next: RegisterErrors = {};
        if (!role) next.role = "Choose how you want to join.";
        return next;
    }

    function validateStepTwo(): RegisterErrors {
        const next: RegisterErrors = {};

        if (role === "wanderer") {
            if (!fullName.trim()) next.fullName = "Full name is required.";
        } else {
            if (!cafeName.trim()) next.cafeName = "Café name is required.";
            if (!contactName.trim()) next.contactName = "Contact person name is required.";
        }

        if (!email.trim()) next.email = "Email is required.";
        else if (!isValidEmail(email)) next.email = "Enter a valid email address.";

        if (!isValidPassword(password)) next.password = "Password must be at least 8 characters.";
        if (!confirmPassword) next.confirmPassword = "Please confirm your password.";
        else if (!passwordsMatch(password, confirmPassword)) {
            next.confirmPassword = "Passwords do not match.";
        }

        return next;
    }

    function handleContinue(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setNotice(null);
        setFormError(null);
        const nextErrors = validateStepOne();
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;
        setStep(2);
    }

    async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isSubmitting) return;
        setNotice(null);
        setFormError(null);

        const nextErrors = validateStepTwo();
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) {
            const firstField =
                nextErrors.fullName
                    ? "register-full-name"
                    : nextErrors.cafeName
                      ? "register-cafe-name"
                      : nextErrors.contactName
                        ? "register-contact-name"
                        : nextErrors.email
                          ? "register-email"
                          : nextErrors.password
                            ? "register-password"
                            : "register-confirm-password";
            document.getElementById(firstField)?.focus();
            return;
        }

        setIsSubmitting(true);

        const result =
            role === "wanderer"
                ? await register({
                      role: "wanderer",
                      email,
                      password,
                      fullName,
                  })
                : await register({
                      role: "cafe",
                      email,
                      password,
                      cafeName,
                      contactName,
                  });

        setIsSubmitting(false);

        if (!result.ok) {
            setFormError(result.message);
            return;
        }

        if (result.requiresEmailConfirmation) {
            setAwaitingConfirmation(true);
            setNotice(result.message);
            return;
        }

        router.push(dashboardPathForRole(result.profile.account_type));
        router.refresh();
    }

    async function handleResend() {
        if (isResending) return;
        setFormError(null);
        setIsResending(true);
        const result = await resendConfirmationEmail(email);
        setIsResending(false);
        if (!result.ok) {
            setFormError(result.message);
            return;
        }
        setNotice(result.message);
    }

    if (awaitingConfirmation) {
        return (
            <div className={styles.formCard}>
                <div className={styles.form}>
                    <p className={styles.formStepLabel}>Check your email</p>
                    {notice ? (
                        <p className={styles.notice} role="status">
                            {notice}
                        </p>
                    ) : null}
                    {formError ? (
                        <p className={styles.formError} role="alert">
                            {formError}
                        </p>
                    ) : null}
                    <button
                        type="button"
                        className={styles.submitButton}
                        onClick={() => void handleResend()}
                        disabled={isResending}
                    >
                        {isResending ? "Sending…" : "Resend confirmation email"}
                    </button>
                    <Link href="/login" className={styles.secondaryButton}>
                        Back to login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.formCard}>
            {step === 2 ? (
                <p className={styles.formStepLabel}>{copy.registerHeading}</p>
            ) : null}

            {step === 1 ? (
                <form className={styles.form} onSubmit={handleContinue} noValidate>
                    <RoleSelector
                        name="register-role"
                        legend="Join THIKANA as"
                        value={role}
                        onChange={setRole}
                        error={errors.role}
                    />
                    <button type="submit" className={styles.submitButton}>
                        Continue
                    </button>
                </form>
            ) : (
                <form className={styles.form} onSubmit={handleRegister} noValidate>
                    {role === "wanderer" ? (
                        <div className={styles.field}>
                            <label htmlFor="register-full-name" className={styles.label}>
                                Full name
                            </label>
                            <input
                                id="register-full-name"
                                name="fullName"
                                type="text"
                                autoComplete="name"
                                value={fullName}
                                onChange={(event) => setFullName(event.target.value)}
                                className={styles.input}
                                aria-invalid={Boolean(errors.fullName)}
                                aria-describedby={errors.fullName ? "register-full-name-error" : undefined}
                            />
                            {errors.fullName ? (
                                <p id="register-full-name-error" className={styles.errorText} role="alert">
                                    {errors.fullName}
                                </p>
                            ) : null}
                        </div>
                    ) : (
                        <>
                            <div className={styles.field}>
                                <label htmlFor="register-cafe-name" className={styles.label}>
                                    Café name
                                </label>
                                <input
                                    id="register-cafe-name"
                                    name="cafeName"
                                    type="text"
                                    autoComplete="organization"
                                    value={cafeName}
                                    onChange={(event) => setCafeName(event.target.value)}
                                    className={styles.input}
                                    aria-invalid={Boolean(errors.cafeName)}
                                    aria-describedby={errors.cafeName ? "register-cafe-name-error" : undefined}
                                />
                                {errors.cafeName ? (
                                    <p id="register-cafe-name-error" className={styles.errorText} role="alert">
                                        {errors.cafeName}
                                    </p>
                                ) : null}
                            </div>
                            <div className={styles.field}>
                                <label htmlFor="register-contact-name" className={styles.label}>
                                    Contact person
                                </label>
                                <input
                                    id="register-contact-name"
                                    name="contactName"
                                    type="text"
                                    autoComplete="name"
                                    value={contactName}
                                    onChange={(event) => setContactName(event.target.value)}
                                    className={styles.input}
                                    aria-invalid={Boolean(errors.contactName)}
                                    aria-describedby={errors.contactName ? "register-contact-name-error" : undefined}
                                />
                                {errors.contactName ? (
                                    <p id="register-contact-name-error" className={styles.errorText} role="alert">
                                        {errors.contactName}
                                    </p>
                                ) : null}
                            </div>
                        </>
                    )}

                    <div className={styles.field}>
                        <label htmlFor="register-email" className={styles.label}>
                            Email address
                        </label>
                        <input
                            id="register-email"
                            name="email"
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            className={styles.input}
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby={errors.email ? "register-email-error" : undefined}
                        />
                        {errors.email ? (
                            <p id="register-email-error" className={styles.errorText} role="alert">
                                {errors.email}
                            </p>
                        ) : null}
                    </div>

                    <PasswordField
                        id="register-password"
                        label="Password"
                        value={password}
                        onChange={setPassword}
                        autoComplete="new-password"
                        error={errors.password}
                        describedBy="register-password-hint"
                    />
                    <p id="register-password-hint" className={styles.roleDescription}>
                        At least 8 characters.
                    </p>

                    <PasswordField
                        id="register-confirm-password"
                        label="Confirm password"
                        value={confirmPassword}
                        onChange={setConfirmPassword}
                        autoComplete="new-password"
                        error={errors.confirmPassword}
                    />

                    <div className={styles.stepActions}>
                        <button
                            type="button"
                            className={styles.secondaryButton}
                            onClick={() => {
                                setStep(1);
                                setErrors({});
                                setNotice(null);
                                setFormError(null);
                            }}
                        >
                            Back
                        </button>
                        <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
                            {isSubmitting ? "Creating account…" : copy.submitRegisterLabel}
                        </button>
                    </div>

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
            )}

            <p className={styles.footerText}>
                Already have an account?{" "}
                <Link href="/login" className={styles.footerLink}>
                    Sign in
                </Link>
            </p>
        </div>
    );
}
