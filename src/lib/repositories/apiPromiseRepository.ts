import { apiClient, ApiError } from "@/src/lib/api/client";
import type { ApiPaginatedPromiseDto, ApiPromiseDto } from "@/src/lib/api/dto/promise";
import {
    mapCreatePinToApiRequest,
    mapPromiseDtoToPin,
    mapPromiseDtosToPins,
    serializeBounds,
} from "@/src/lib/api/mappers/promiseMapper";
import type { PromisePinQuery, PromiseRepository } from "@/src/lib/repositories/promiseRepository";
import type { PinCategory, PromisePin } from "@/src/types";

const PROMISES_PATH = "/promises";
const DEFAULT_PAGE_SIZE = "100";

export class ApiPromiseRepository implements PromiseRepository {
    async getAllPins(query?: PromisePinQuery): Promise<PromisePin[]> {
        const params: Record<string, string> = {
            page: String(query?.page ?? 1),
            page_size: DEFAULT_PAGE_SIZE,
        };

        if (query?.category && query.category !== "all") {
            params.filter = query.category;
        }
        if (query?.bounds) {
            params.bounds = serializeBounds(query.bounds);
        }

        const response = await apiClient.get<ApiPaginatedPromiseDto>(PROMISES_PATH, { params });
        return mapPromiseDtosToPins(response.data ?? []);
    }

    async getPinById(id: string): Promise<PromisePin | null> {
        try {
            const dto = await apiClient.get<ApiPromiseDto>(`${PROMISES_PATH}/${id}`);
            return mapPromiseDtoToPin(dto);
        } catch (error) {
            if (error instanceof ApiError && error.status === 404) {
                return null;
            }
            throw error;
        }
    }

    async createPin(
        pin: Omit<PromisePin, "id" | "createdAt">,
        options?: { authToken?: string },
    ): Promise<PromisePin> {
        const dto = await apiClient.post<ApiPromiseDto>(
            PROMISES_PATH,
            mapCreatePinToApiRequest(pin),
            options?.authToken ? { authToken: options.authToken } : undefined,
        );
        return mapPromiseDtoToPin(dto);
    }

    async deletePin(id: string, options?: { authToken?: string }): Promise<void> {
        await apiClient.delete<void>(
            `${PROMISES_PATH}/${id}`,
            options?.authToken ? { authToken: options.authToken } : undefined,
        );
    }

    async getPinsByCategory(category: PinCategory, query?: PromisePinQuery): Promise<PromisePin[]> {
        return this.getAllPins({ ...query, category });
    }
}
