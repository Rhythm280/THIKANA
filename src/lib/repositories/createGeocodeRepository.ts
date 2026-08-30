import { MockGeocodeRepository } from "@/src/lib/repositories/geocodeRepository";
import type { GeocodeRepository } from "@/src/lib/repositories/geocodeRepository";

/**
 * Geocoding API backend is deferred during the auth-only backend phase.
 * Always return the mock repository until the feature is rebuilt.
 */
export function createGeocodeRepository(): GeocodeRepository {
    return new MockGeocodeRepository();
}
