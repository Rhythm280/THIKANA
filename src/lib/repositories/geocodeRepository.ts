import type { GeocodeResult } from "@/src/features/promise-board/types";

export interface GeocodeRepository {
    geocodeLocation(location: string): Promise<GeocodeResult | null>;
}

export class MockGeocodeRepository implements GeocodeRepository {
    async geocodeLocation(location: string): Promise<GeocodeResult | null> {
        const { geocodeLocation } = await import(
            "@/src/features/promise-board/services/geocoder"
        );
        return geocodeLocation(location);
    }
}
