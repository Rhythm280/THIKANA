import { createGeocodeRepository } from "@/src/lib/repositories/createGeocodeRepository";
import { ApiError } from "@/src/lib/api/client";
import type { GeocodeResult } from "@/src/features/promise-board/types";

const geocodeRepository = createGeocodeRepository();

export class GeocoderError extends Error {
    constructor(
        message: string,
        public readonly code?: string,
    ) {
        super(message);
        this.name = "GeocoderError";
    }
}

export async function geocodeLocation(location: string): Promise<GeocodeResult | null> {
    try {
        return await geocodeRepository.geocodeLocation(location);
    } catch (error) {
        if (error instanceof ApiError) {
            throw new GeocoderError(error.message, error.code);
        }
        if (error instanceof GeocoderError) {
            throw error;
        }
        throw new GeocoderError("Geocoding request failed", "GEOCODE_ERROR");
    }
}
