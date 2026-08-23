import { promiseRepository } from "@/src/lib/repositories/promiseRepository";
import type { PromisePin, PinCategory } from "@/src/types";

export interface PromiseService {
    getAllPins(): Promise<PromisePin[]>;
    getPinById(id: string): Promise<PromisePin | null>;
    createPin(pin: Omit<PromisePin, "id" | "createdAt">): Promise<PromisePin>;
    deletePin(id: string): Promise<void>;
    getPinsByCategory(category: PinCategory): Promise<PromisePin[]>;
}

export class PromiseServiceImpl implements PromiseService {
    async getAllPins(): Promise<PromisePin[]> {
        return promiseRepository.getAllPins();
    }

    async getPinById(id: string): Promise<PromisePin | null> {
        return promiseRepository.getPinById(id);
    }

    async createPin(pin: Omit<PromisePin, "id" | "createdAt">): Promise<PromisePin> {
        return promiseRepository.createPin(pin);
    }

    async deletePin(id: string): Promise<void> {
        return promiseRepository.deletePin(id);
    }

    async getPinsByCategory(category: PinCategory): Promise<PromisePin[]> {
        return promiseRepository.getPinsByCategory(category);
    }
}

export const promiseService = new PromiseServiceImpl();