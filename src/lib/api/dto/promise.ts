import type { PinCategory } from "@/src/types";

/** Wire-format types matching FastAPI JSON (snake_case). */

export interface ApiPromiseDto {
    id: string;
    title: string;
    category: PinCategory;
    latitude: number;
    longitude: number;
    description: string;
    location: string;
    author: string;
    author_id?: string | null;
    created_at: string;
}

export interface ApiPaginatedPromiseDto {
    data: ApiPromiseDto[];
    total: number;
    page: number;
    page_size: number;
    has_more: boolean;
}

export interface ApiCreatePromiseRequest {
    title: string;
    location: string;
    category: PinCategory;
    description: string;
}

export interface ApiGeocodeRequest {
    location: string;
}

export interface ApiGeocodeResponse {
    latitude: number;
    longitude: number;
}
