export type DataSource = "mock" | "api";

/**
 * Selects mock vs live API repositories.
 *
 * NEXT_PUBLIC_DATA_SOURCE:
 *   mock (default) — in-memory / static demo data
 *   api            — FastAPI at NEXT_PUBLIC_API_URL
 */
export function getDataSource(): DataSource {
    const raw = process.env.NEXT_PUBLIC_DATA_SOURCE?.trim().toLowerCase();
    if (raw === "api") {
        return "api";
    }
    return "mock";
}

export function isApiDataSource(): boolean {
    return getDataSource() === "api";
}
