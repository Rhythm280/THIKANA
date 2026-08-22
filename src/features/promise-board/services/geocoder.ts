import type { GeocodeResult } from "@/src/features/promise-board/types";

const NOMINATIM_BASE_URL = "https://nominatim.openstreetmap.org/search";

export class GeocoderError extends Error {
    constructor(
        message: string,
        public readonly code?: string,
    ) {
        super(message);
        this.name = "GeocoderError";
    }
}

async function fetchWithTimeout(
    url: string,
    options: RequestInit & { timeout?: number } = {},
): Promise<Response> {
    const { timeout = 8000, ...fetchOptions } = options;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(url, {
            ...fetchOptions,
            signal: controller.signal,
        });
        return response;
    } finally {
        clearTimeout(timeoutId);
    }
}

export async function geocodeLocation(location: string): Promise<GeocodeResult | null> {
    const query = location.trim();
    if (!query) return null;

    try {
        const url = `${NOMINATIM_BASE_URL}?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`;
        const response = await fetchWithTimeout(url, {
            headers: { Accept: "application/json" },
        });

        if (!response.ok) {
            throw new GeocoderError(`Geocoding failed: ${response.status}`, "HTTP_ERROR");
        }

        const data = (await response.json()) as Array<{ lat?: string; lon?: string }>;
        const result = data[0];

        if (!result?.lat || !result?.lon) {
            return null;
        }

        return {
            latitude: Number(result.lat),
            longitude: Number(result.lon),
        };
    } catch (error) {
        if (error instanceof GeocoderError) {
            throw error;
        }
        if (error instanceof DOMException && error.name === "AbortError") {
            throw new GeocoderError("Geocoding request timed out", "TIMEOUT");
        }
        throw new GeocoderError("Geocoding request failed", "NETWORK_ERROR");
    }
}

export function getFallbackCoordinates(pinCount: number): GeocodeResult {
    return {
        latitude: 26.9038 + (pinCount % 4) * 0.035,
        longitude: 75.1876 + (pinCount % 3) * 0.04,
    };
}