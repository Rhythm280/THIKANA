import Link from "next/link";
import { AuthBackground } from "@/src/features/auth/components/AuthBackground";
import styles from "@/src/features/auth/styles/Auth.module.css";

type AuthShellVariant = "login" | "register" | "recovery";

interface AuthShellProps {
    children: React.ReactNode;
    alternateHref: string;
    alternateLabel: string;
    variant: AuthShellVariant;
}

const SHELL_COPY: Record<
    AuthShellVariant,
    { mobileTitle: string; headerShort: string; title: string; body: string }
> = {
    login: {
        mobileTitle: "Welcome back",
        headerShort: "Join",
        title: "Welcome back to the road.",
        body: "Sign in to pick up where your last journey paused — notes left, stories waiting, paths yet to cross.",
    },
    register: {
        mobileTitle: "Join the journey",
        headerShort: "Sign in",
        title: "Begin your THIKANA chapter.",
        body: "Join as a wanderer or register your café. The community gathers where journeys slow down.",
    },
    recovery: {
        mobileTitle: "Reset your password",
        headerShort: "Sign in",
        title: "Find your way back.",
        body: "Request a reset link or choose a new password. Your THIKANA session stays with Supabase.",
    },
};

export function AuthShell({ children, alternateHref, alternateLabel, variant }: AuthShellProps) {
    const copy = SHELL_COPY[variant];

    return (
        <div className={styles.shell}>
            <AuthBackground variant={variant} />

            <header className={styles.header}>
                <Link href="/" className={styles.brand}>
                    THIKANA
                </Link>
                <Link href={alternateHref} className={styles.headerLink}>
                    <span className={styles.headerLinkFull}>{alternateLabel}</span>
                    <span className={styles.headerLinkShort}>{copy.headerShort}</span>
                </Link>
            </header>

            <div className={styles.layout}>
                <div className={styles.formPanel}>
                    <div className={styles.formColumn}>
                        <div className={styles.formMobileHero}>
                            <p className={styles.formMobileBrand}>THIKANA</p>
                            <h2 className={styles.formMobileTitle}>{copy.mobileTitle}</h2>
                        </div>
                        {children}
                    </div>
                </div>

                <aside className={styles.atmosphere} aria-label="About THIKANA">
                    <div className={styles.atmosphereInner}>
                        <p className={styles.eyebrow}>A place for paths to cross</p>
                        <h1 className={styles.atmosphereTitle}>{copy.title}</h1>
                        <p className={styles.atmosphereCopy}>{copy.body}</p>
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
