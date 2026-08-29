import type { MapBounds } from "@/src/lib/api/mappers/promiseMapper";
import type { PromisePin, PinCategory } from "@/src/types";

export interface PromisePinQuery {
    bounds?: MapBounds;
    category?: PinCategory | "all";
    page?: number;
}

export interface PromiseWriteOptions {
    authToken?: string;
}

export interface PromiseRepository {
    getAllPins(query?: PromisePinQuery): Promise<PromisePin[]>;
    getPinById(id: string): Promise<PromisePin | null>;
    createPin(
        pin: Omit<PromisePin, "id" | "createdAt">,
        options?: PromiseWriteOptions,
    ): Promise<PromisePin>;
    deletePin(id: string, options?: PromiseWriteOptions): Promise<void>;
    getPinsByCategory(category: PinCategory, query?: PromisePinQuery): Promise<PromisePin[]>;
}

export class MockPromiseRepository implements PromiseRepository {
    async getAllPins(_query?: PromisePinQuery): Promise<PromisePin[]> {
        const { promisePins } = await import("@/src/data/musafir");
        return promisePins;
    }

    async getPinById(id: string): Promise<PromisePin | null> {
        const { promisePins } = await import("@/src/data/musafir");
        return promisePins.find((p) => p.id === id) ?? null;
    }

    async createPin(pin: Omit<PromisePin, "id" | "createdAt">): Promise<PromisePin> {
        const newPin: PromisePin = {
            ...pin,
            id: `pin-${Date.now()}`,
            createdAt: "Just now",
        };
        return newPin;
    }

    async deletePin(_id: string): Promise<void> {
        return;
    }

    async getPinsByCategory(category: PinCategory, _query?: PromisePinQuery): Promise<PromisePin[]> {
        const { promisePins } = await import("@/src/data/musafir");
        return promisePins.filter((p) => p.category === category);
    }
}
