import type { ApiCreatePromiseRequest, ApiPromiseDto } from "@/src/lib/api/dto/promise";
import { formatRelativeTime } from "@/src/lib/api/mappers/formatRelativeTime";
import type { PinCategory, PromisePin } from "@/src/types";

export interface MapBounds {
    north: number;
    south: number;
    east: number;
    west: number;
}

export function serializeBounds(bounds: MapBounds): string {
    return `${bounds.north},${bounds.south},${bounds.east},${bounds.west}`;
}

export function mapPromiseDtoToPin(dto: ApiPromiseDto): PromisePin {
    return {
        id: dto.id,
        title: dto.title,
        category: dto.category,
        latitude: dto.latitude,
        longitude: dto.longitude,
        description: dto.description,
        location: dto.location,
        author: dto.author,
        createdAt: formatRelativeTime(dto.created_at),
    };
}

export function mapPromiseDtosToPins(dtos: ApiPromiseDto[]): PromisePin[] {
    return dtos.map(mapPromiseDtoToPin);
}

export function mapCreatePinToApiRequest(
    pin: Omit<PromisePin, "id" | "createdAt">,
): ApiCreatePromiseRequest {
    return {
        title: pin.title,
        location: pin.location,
        category: pin.category,
        description: pin.description,
    };
}

export function isPinCategory(value: string): value is PinCategory {
    return value === "tip" || value === "warning" || value === "note";
}
