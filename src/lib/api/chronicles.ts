import { apiClient } from "@/src/lib/api/client";
import type { Chronicle } from "@/src/data/musafir";

interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    pageSize: number;
}

export const chroniclesApi = {
    async list(params?: {
        page?: number;
        pageSize?: number;
        tag?: string;
        authorId?: string;
    }): Promise<PaginatedResponse<Chronicle>> {
        return apiClient.get<PaginatedResponse<Chronicle>>("/chronicles", { params: params as Record<string, string> });
    },

    async get(slug: string): Promise<Chronicle> {
        return apiClient.get<Chronicle>(`/chronicles/${slug}`);
    },

    async getById(id: string): Promise<Chronicle> {
        return apiClient.get<Chronicle>(`/chronicles/id/${id}`);
    },
};