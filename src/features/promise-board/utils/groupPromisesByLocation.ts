import type { PromisePin } from "@/src/types";

export interface PromiseBoardLocation {
    key: string;
    label: string;
    latitude: number;
    longitude: number;
    promises: PromisePin[];
}

/** Normalize location label into a stable grouping key. */
export function normalizeLocationKey(location: string): string {
    return location.trim().toLowerCase().replace(/\s+/g, " ");
}

/** Group pins by location label; average coordinates when multiple pins share a place. */
export function groupPromisesByLocation(pins: PromisePin[]): PromiseBoardLocation[] {
    const map = new Map<string, PromiseBoardLocation>();

    for (const pin of pins) {
        const key = normalizeLocationKey(pin.location);
        const existing = map.get(key);

        if (existing) {
            existing.promises.push(pin);
        } else {
            map.set(key, {
                key,
                label: pin.location.trim(),
                latitude: pin.latitude,
                longitude: pin.longitude,
                promises: [pin],
            });
        }
    }

    return Array.from(map.values()).map((board) => {
        if (board.promises.length <= 1) return board;

        const count = board.promises.length;
        const latitude =
            board.promises.reduce((sum, pin) => sum + pin.latitude, 0) / count;
        const longitude =
            board.promises.reduce((sum, pin) => sum + pin.longitude, 0) / count;

        return { ...board, latitude, longitude };
    });
}

/** Filter boards to those with at least one pin matching the category filter. */
export function filterBoardsByCategory(
    boards: PromiseBoardLocation[],
    filter: "all" | PromisePin["category"],
): PromiseBoardLocation[] {
    if (filter === "all") return boards;

    return boards
        .map((board) => ({
            ...board,
            promises: board.promises.filter((pin) => pin.category === filter),
        }))
        .filter((board) => board.promises.length > 0);
}
