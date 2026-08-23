import type { PromisePin, PinCategory } from "@/src/types";

export interface PromiseRepository {
    getAllPins(): Promise<PromisePin[]>;
    getPinById(id: string): Promise<PromisePin | null>;
    createPin(pin: Omit<PromisePin, "id" | "createdAt">): Promise<PromisePin>;
    deletePin(id: string): Promise<void>;
    getPinsByCategory(category: PinCategory): Promise<PromisePin[]>;
}

export class MockPromiseRepository implements PromiseRepository {
    async getAllPins(): Promise<PromisePin[]> {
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

    async deletePin(id: string): Promise<void> {
        // Mock - in real implementation would remove from data source
        return;
    }

    async getPinsByCategory(category: PinCategory): Promise<PromisePin[]> {
        const { promisePins } = await import("@/src/data/musafir");
        return promisePins.filter((p) => p.category === category);
    }
}

export const promiseRepository = new MockPromiseRepository();