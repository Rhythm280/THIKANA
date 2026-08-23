import { userRepository } from "@/src/lib/repositories/userRepository";
import type { Traveler } from "@/src/types";

export interface UserService {
    getCurrentUserProfile(): Promise<Traveler>;
    getTravelerById(id: string): Promise<Traveler | null>;
}

export class UserServiceImpl implements UserService {
    async getCurrentUserProfile(): Promise<Traveler> {
        return userRepository.getCurrentUserProfile();
    }

    async getTravelerById(id: string): Promise<Traveler | null> {
        return userRepository.getTravelerById(id);
    }
}

export const userService = new UserServiceImpl();