import Link from "next/link";
import {
    getProfileInitials,
    getWandererDashboardData,
} from "@/src/features/dashboard/server/getWandererDashboardData";
import { requireDashboardRole } from "@/src/features/dashboard/server/requireDashboardRole";
import styles from "@/src/features/dashboard/styles/WandererDashboard.module.css";

const JOURNEY_ACTIONS = [
    {
        href: "/explore",
        label: "Explore",
        title: "Explore nearby travelers",
        copy: "Discover nearby travelers and café spaces along your route.",
    },
    {
        href: "/promise",
        label: "Promise",
        title: "Leave a Promise",
        copy: "Read or leave notes for other travelers on the Promise Board.",
    },
    {
        href: "/experiences",
        label: "Experiences",
        title: "Read Chronicles",
        copy: "Browse travel chronicles and stories from the road.",
    },
    {
        href: "/connect",
        label: "Connect",
        title: "Visit Connect",
        copy: "Return to your crossings, guestbook, and shared memories.",
    },
] as const;

export async function WandererDashboard() {
    const auth = await requireDashboardRole("wanderer");
    const data = await getWandererDashboardData(auth);
    const initials = getProfileInitials(data.displayName);

    return (
        <div className={styles.dashboard}>
            <header className={styles.header}>
                <div>
                    <p className={styles.eyebrow}>Your THIKANA path</p>
                    <h1 className={styles.title}>Welcome back, {data.displayName}.</h1>
                    <p className={styles.lede}>Where will your path cross next?</p>
                </div>
                <span className={styles.badge}>Wanderer</span>
            </header>

            <div className={styles.grid}>
                <section className={styles.section} aria-labelledby="journey-heading">
                    <div className={styles.sectionCard}>
                        <h2 id="journey-heading" className={styles.sectionTitle}>
                            Continue your journey
                        </h2>
                        <p className={styles.sectionIntro}>
                            Step back into the places where THIKANA already lives for you.
                        </p>
                        <div className={styles.actionList}>
                            {JOURNEY_ACTIONS.map((action) => (
                                <Link key={action.href} href={action.href} className={styles.actionLink}>
                                    <span className={styles.actionLabel}>{action.label}</span>
                                    <span className={styles.actionTitle}>{action.title}</span>
                                    <span className={styles.actionCopy}>{action.copy}</span>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>

                <aside className={styles.section} aria-labelledby="identity-heading">
                    <div className={styles.sectionCard}>
                        <h2 id="identity-heading" className={styles.sectionTitle}>
                            Your THIKANA identity
                        </h2>
                        <div className={styles.profileCard}>
                            <div
                                className={styles.avatar}
                                aria-label={`${data.displayName} profile initials`}
                                role="img"
                            >
                                {initials}
                            </div>
                            <div>
                                <p className={styles.profileName}>{data.displayName}</p>
                                <p className={styles.profileMeta}>Wanderer account</p>
                            </div>
                            <ul className={styles.detailList}>
                                {data.fullName && data.fullName !== data.displayName ? (
                                    <li className={styles.detailItem}>
                                        <span className={styles.detailLabel}>Full name</span>
                                        <span className={styles.detailValue}>{data.fullName}</span>
                                    </li>
                                ) : null}
                                <li className={styles.detailItem}>
                                    <span className={styles.detailLabel}>Account type</span>
                                    <span className={styles.detailValue}>Wanderer</span>
                                </li>
                                {data.email ? (
                                    <li className={styles.detailItem}>
                                        <span className={styles.detailLabel}>Email</span>
                                        <span className={styles.detailValue}>{data.email}</span>
                                    </li>
                                ) : null}
                            </ul>
                        </div>
                    </div>
                </aside>
            </div>

            <section className={styles.section} aria-labelledby="activity-heading">
                <div className={styles.sectionCard}>
                    <h2 id="activity-heading" className={styles.sectionTitle}>
                        Recent activity
                    </h2>
                    <div className={styles.emptyState}>
                        <h3 className={styles.emptyTitle}>Your path is still quiet.</h3>
                        <p className={styles.emptyCopy}>
                            Promises, memories, and crossings will appear here as your journey grows.
                            There is no activity feed connected yet — this space stays honest until real
                            data is available.
                        </p>
                        <div className={styles.emptyActions}>
                            <Link href="/explore" className={styles.emptyAction}>
                                Explore
                            </Link>
                            <Link href="/promise" className={styles.emptyAction}>
                                Leave a Promise
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
