import Link from "next/link";
import { AuthBackground } from "@/src/features/auth/components/AuthBackground";
import styles from "@/src/features/auth/styles/Auth.module.css";

interface AuthShellProps {
    children: React.ReactNode;
    alternateHref: string;
    alternateLabel: string;
    variant: "login" | "register";
}

export function AuthShell({ children, alternateHref, alternateLabel, variant }: AuthShellProps) {
    return (
        <div className={styles.shell}>
            <AuthBackground variant={variant} />

            <header className={styles.header}>
                <Link href="/" className={styles.brand}>
                    THIKANA
                </Link>
                <Link href={alternateHref} className={styles.headerLink}>
                    <span className={styles.headerLinkFull}>{alternateLabel}</span>
                    <span className={styles.headerLinkShort}>
                        {variant === "login" ? "Join" : "Sign in"}
                    </span>
                </Link>
            </header>

            <div className={styles.layout}>
                <div className={styles.formPanel}>
                    <div className={styles.formColumn}>
                        <div className={styles.formMobileHero}>
                            <p className={styles.formMobileBrand}>THIKANA</p>
                            <h2 className={styles.formMobileTitle}>
                                {variant === "login" ? "Welcome back" : "Join the journey"}
                            </h2>
                        </div>
                        {children}
                    </div>
                </div>

                <aside className={styles.atmosphere} aria-label="About THIKANA">
                    <div className={styles.atmosphereInner}>
                        <p className={styles.eyebrow}>A place for paths to cross</p>
                        <h1 className={styles.atmosphereTitle}>
                            {variant === "login"
                                ? "Welcome back to the road."
                                : "Begin your THIKANA chapter."}
                        </h1>
                        <p className={styles.atmosphereCopy}>
                            {variant === "login"
                                ? "Sign in to pick up where your last journey paused — notes left, stories waiting, paths yet to cross."
                                : "Join as a wanderer or register your café. The community gathers where journeys slow down."}
                        </p>
                        <div className={styles.coordinates}>32.25°N · 78.03°E · Spiti Valley</div>
                    </div>
                    <svg className={styles.routeLine} viewBox="0 0 320 120" aria-hidden="true">
                        <path d="M8 96 C 72 24, 128 108, 196 44 S 280 20, 312 64" />
                    </svg>
                </aside>
            </div>
        </div>
    );
}
