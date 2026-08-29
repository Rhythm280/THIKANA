/** Presentation helper: ISO timestamp → human-readable relative label. */

const UNITS: { limit: number; divisor: number; label: string }[] = [
    { limit: 60, divisor: 1, label: "second" },
    { limit: 3600, divisor: 60, label: "minute" },
    { limit: 86400, divisor: 3600, label: "hour" },
    { limit: 604800, divisor: 86400, label: "day" },
    { limit: 2592000, divisor: 604800, label: "week" },
    { limit: 31536000, divisor: 2592000, label: "month" },
    { limit: Infinity, divisor: 31536000, label: "year" },
];

export function formatRelativeTime(isoTimestamp: string, now: Date = new Date()): string {
    const created = new Date(isoTimestamp);
    const seconds = Math.max(0, Math.floor((now.getTime() - created.getTime()) / 1000));

    if (seconds < 10) {
        return "Just now";
    }

    for (const unit of UNITS) {
        if (seconds < unit.limit) {
            const value = Math.floor(seconds / unit.divisor);
            const plural = value === 1 ? unit.label : `${unit.label}s`;
            return `${value} ${plural} ago`;
        }
    }

    return "Just now";
}
