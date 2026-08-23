import { userRepository } from "@/src/lib/repositories/userRepository";
import { memoryRepository } from "@/src/lib/repositories/memoryRepository";
import type { Traveler, Memory } from "@/src/types";

export interface ProfileService {
    getCurrentUserProfile(): Promise<Traveler>;
    getSharedMemories(): Promise<Memory[]>;
    getGuestbookMemories(): Promise<Memory[]>;
}

export class ProfileServiceImpl implements ProfileService {
    async getCurrentUserProfile(): Promise<Traveler> {
        return userRepository.getCurrentUserProfile();
    }

    async getSharedMemories(): Promise<Memory[]> {
        return memoryRepository.getProfileFeedMemories();
    }

    async getGuestbookMemories(): Promise<Memory[]> {
        return memoryRepository.getGuestbookMemories();
    }
}

export const profileService = new ProfileServiceImpl();