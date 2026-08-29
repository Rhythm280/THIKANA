/** Wire-format types matching FastAPI JSON (snake_case). */

export interface ApiTravelerProfileDto {
    id: string;
    name: string;
    role: string;
    location?: string | null;
    avatar_url?: string | null;
    coordinates?: { latitude: number; longitude: number } | null;
    distance?: string | null;
    status?: "online" | "away" | null;
    journeys?: number;
    places?: number;
    paths?: number;
    created_at?: string;
    updated_at?: string;
}

export interface ApiExperienceDto {
    id: string;
    title: string;
    location: string;
    coordinates: string;
    excerpt: string;
    content: string[];
    author: ApiTravelerProfileDto;
    read_time: string;
    image_url: string;
    tags: string[];
    upvotes: number;
    bookmarked: boolean;
    created_at: string;
}

export interface ApiPaginatedExperienceDto {
    data: ApiExperienceDto[];
    total: number;
    page: number;
    page_size: number;
    has_more: boolean;
}
