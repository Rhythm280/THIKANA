import type { Traveler } from "@/src/types";

export interface UserRepository {
    getCurrentUserProfile(): Promise<Traveler>;
    getTravelerById(id: string): Promise<Traveler | null>;
}

export class MockUserRepository implements UserRepository {
    async getCurrentUserProfile(): Promise<Traveler> {
        const { travelerProfile } = await import("@/src/data/musafir");
        return travelerProfile;
    }

    async getTravelerById(id: string): Promise<Traveler | null> {
        const { travelerProfile } = await import("@/src/data/musafir");
        return travelerProfile.id === id ? travelerProfile : null;
    }
}

export const userRepository = new MockUserRepository();