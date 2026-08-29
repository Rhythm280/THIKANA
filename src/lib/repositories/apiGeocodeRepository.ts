import { apiClient, ApiError } from "@/src/lib/api/client";
import type { ApiGeocodeResponse } from "@/src/lib/api/dto/promise";
import type { GeocodeRepository } from "@/src/lib/repositories/geocodeRepository";
import type { GeocodeResult } from "@/src/features/promise-board/types";

const GEOCODE_PATH = "/geocode";

export class ApiGeocodeRepository implements GeocodeRepository {
    async geocodeLocation(location: string): Promise<GeocodeResult | null> {
        const query = location.trim();
        if (!query) {
            return null;
        }

        try {
            const response = await apiClient.post<ApiGeocodeResponse>(GEOCODE_PATH, {
                location: query,
            });
            return {
                latitude: response.latitude,
                longitude: response.longitude,
            };
        } catch (error) {
            if (error instanceof ApiError && error.status === 404) {
                return null;
            }
            throw error;
        }
    }
}
