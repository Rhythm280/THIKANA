import { createPromiseRepository } from "@/src/lib/repositories/createPromiseRepository";
import type {
    PromisePinQuery,
    PromiseWriteOptions,
} from "@/src/lib/repositories/promiseRepository";
import type { PromisePin, PinCategory } from "@/src/types";

const promiseRepository = createPromiseRepository();

export interface PromiseService {
    getAllPins(query?: PromisePinQuery): Promise<PromisePin[]>;
    getPinById(id: string): Promise<PromisePin | null>;
    createPin(
        pin: Omit<PromisePin, "id" | "createdAt">,
        options?: PromiseWriteOptions,
    ): Promise<PromisePin>;
    deletePin(id: string, options?: PromiseWriteOptions): Promise<void>;
    getPinsByCategory(category: PinCategory, query?: PromisePinQuery): Promise<PromisePin[]>;
}

export class PromiseServiceImpl implements PromiseService {
    async getAllPins(query?: PromisePinQuery): Promise<PromisePin[]> {
        return promiseRepository.getAllPins(query);
    }

    async getPinById(id: string): Promise<PromisePin | null> {
        return promiseRepository.getPinById(id);
    }

    async createPin(
        pin: Omit<PromisePin, "id" | "createdAt">,
        options?: PromiseWriteOptions,
    ): Promise<PromisePin> {
        return promiseRepository.createPin(pin, options);
    }

    async deletePin(id: string, options?: PromiseWriteOptions): Promise<void> {
        return promiseRepository.deletePin(id, options);
    }

    async getPinsByCategory(category: PinCategory, query?: PromisePinQuery): Promise<PromisePin[]> {
        return promiseRepository.getPinsByCategory(category, query);
    }
}

export const promiseService = new PromiseServiceImpl();
