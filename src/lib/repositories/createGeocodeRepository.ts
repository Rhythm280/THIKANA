import { isApiDataSource } from "@/src/lib/config/dataSource";
import { ApiGeocodeRepository } from "@/src/lib/repositories/apiGeocodeRepository";
import type { GeocodeRepository } from "@/src/lib/repositories/geocodeRepository";
import { MockGeocodeRepository } from "@/src/lib/repositories/geocodeRepository";

export function createGeocodeRepository(): GeocodeRepository {
    if (isApiDataSource()) {
        return new ApiGeocodeRepository();
    }
    return new MockGeocodeRepository();
}
