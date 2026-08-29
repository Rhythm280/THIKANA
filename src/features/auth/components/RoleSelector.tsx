"use client";

import { Coffee, Compass } from "lucide-react";
import { ROLE_CONFIG } from "@/src/features/auth/constants";
import type { AccountRole } from "@/src/features/auth/types";
import styles from "@/src/features/auth/styles/Auth.module.css";

interface RoleSelectorProps {
    name: string;
    value: AccountRole;
    onChange: (role: AccountRole) => void;
    legend: string;
    error?: string;
    context?: "login" | "register";
}

const ROLE_ICONS = {
    wanderer: Compass,
    cafe: Coffee,
} as const;

export function RoleSelector({ name, value, onChange, legend, error, context = "register" }: RoleSelectorProps) {
    return (
        <fieldset className={styles.roleGroup}>
            <legend className={styles.roleLegend}>{legend}</legend>
            {(["wanderer", "cafe"] as const).map((role) => {
                const config = ROLE_CONFIG[role];
                const description =
                    context === "login" && config.loginDescription
                        ? config.loginDescription
                        : config.description;
                const Icon = ROLE_ICONS[role];
                const selected = value === role;
                const inputId = `${name}-${role}`;

                return (
                    <label
                        key={role}
                        htmlFor={inputId}
                        className={`${styles.roleOption} ${selected ? styles.roleOptionSelected : ""}`}
                    >
                        <input
                            id={inputId}
                            className={styles.roleRadio}
                            type="radio"
                            name={name}
                            value={role}
                            checked={selected}
                            onChange={() => onChange(role)}
                        />
                        <span className={styles.roleLabel}>
                            <Icon size={16} aria-hidden="true" />
                            {config.label}
                        </span>
                        <span className={styles.roleDescription}>{description}</span>
                    </label>
                );
            })}
            {error ? (
                <p className={styles.errorText} role="alert">
                    {error}
                </p>
            ) : null}
        </fieldset>
    );
}
