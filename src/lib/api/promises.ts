import { apiClient, ApiError } from "@/src/lib/api/client";
import type { PromisePin, PinCategory } from "@/src/features/promise-board/types";

interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    pageSize: number;
}

interface CreatePinRequest {
    title: string;
    location: string;
    category: PinCategory;
    description: string;
}

interface GeocodeResponse {
    latitude: number;
    longitude: number;
}

export const promisesApi = {
    async list(params?: {
        filter?: "all" | PinCategory;
        page?: number;
        pageSize?: number;
        bounds?: { north: number; south: number; east: number; west: number };
    }): Promise<PaginatedResponse<PromisePin>> {
        return apiClient.get<PaginatedResponse<PromisePin>>("/promises", { params: params as Record<string, string> });
    },

    async get(id: string): Promise<PromisePin> {
        return apiClient.get<PromisePin>(`/promises/${id}`);
    },

    async create(data: CreatePinRequest): Promise<PromisePin> {
        return apiClient.post<PromisePin>("/promises", data);
    },

    async delete(id: string): Promise<void> {
        return apiClient.delete<void>(`/promises/${id}`);
    },

    async geocode(location: string): Promise<GeocodeResponse | null> {
        try {
            return await apiClient.post<GeocodeResponse>("/geocode", { location });
        } catch (error) {
            if (error instanceof ApiError && error.status === 404) {
                return null;
            }
            throw error;
        }
    },
};