"use client";

import { useId, useState } from "react";
import styles from "@/src/features/auth/styles/Auth.module.css";

interface PasswordFieldProps {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    autoComplete: "current-password" | "new-password";
    error?: string;
    describedBy?: string;
}

export function PasswordField({
    id,
    label,
    value,
    onChange,
    autoComplete,
    error,
    describedBy,
}: PasswordFieldProps) {
    const [visible, setVisible] = useState(false);
    const errorId = useId();
    const hasError = Boolean(error);

    return (
        <div className={styles.field}>
            <label htmlFor={id} className={styles.label}>
                {label}
            </label>
            <div className={styles.passwordWrap}>
                <input
                    id={id}
                    name={id}
                    type={visible ? "text" : "password"}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    autoComplete={autoComplete}
                    className={`${styles.input} ${styles.inputPassword}`}
                    aria-invalid={hasError}
                    aria-describedby={
                        [hasError ? errorId : null, describedBy].filter(Boolean).join(" ") || undefined
                    }
                />
                <button
                    type="button"
                    className={styles.passwordToggle}
                    onClick={() => setVisible((current) => !current)}
                    aria-label={visible ? "Hide password" : "Show password"}
                    aria-pressed={visible}
                >
                    {visible ? "Hide" : "Show"}
                </button>
            </div>
            {error ? (
                <p id={errorId} className={styles.errorText} role="alert">
                    {error}
                </p>
            ) : null}
        </div>
    );
}
