import type { Traveler } from "@/src/types";

export interface TravelerRepository {
    getNearbyTravelers(): Promise<Traveler[]>;
    getTravelerById(id: string): Promise<Traveler | null>;
    getCafeRoom(): Promise<{ id: string; name: string; location: string; travelersNearby: number }>;
}

export class MockTravelerRepository implements TravelerRepository {
    async getNearbyTravelers(): Promise<Traveler[]> {
        const { exploreTravelers } = await import("@/src/data/mocks/explore");
        return exploreTravelers;
    }

    async getTravelerById(id: string): Promise<Traveler | null> {
        const { exploreTravelers } = await import("@/src/data/mocks/explore");
        return exploreTravelers.find((t) => t.id === id) ?? null;
    }

    async getCafeRoom(): Promise<{ id: string; name: string; location: string; travelersNearby: number }> {
        const { cafeRoom } = await import("@/src/data/mocks/explore");
        return cafeRoom;
    }
}

export const travelerRepository = new MockTravelerRepository();