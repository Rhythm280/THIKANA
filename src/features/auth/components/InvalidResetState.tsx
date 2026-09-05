import Link from "next/link";
import styles from "@/src/features/auth/styles/Auth.module.css";

export function InvalidResetState() {
    return (
        <div className={styles.formCard}>
            <div className={styles.form}>
                <p className={`${styles.formStepLabel} ${styles.formIntroHeading}`}>Reset unavailable</p>
                <p className={styles.formError} role="alert">
                    This password-reset link is invalid or has expired.
                </p>
                <div className={styles.stepActions}>
                    <Link href="/forgot-password" className={styles.submitButton}>
                        Request another reset email
                    </Link>
                    <Link href="/login" className={styles.secondaryButton}>
                        Back to login
                    </Link>
                </div>
            </div>
        </div>
    );
}
