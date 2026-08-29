import type { ApiExperienceDto, ApiTravelerProfileDto } from "@/src/lib/api/dto/experience";
import type { Chronicle, Traveler } from "@/src/types";

function mapAuthorDtoToTraveler(author: ApiTravelerProfileDto): Traveler {
    return {
        id: author.id,
        name: author.name,
        role: author.role,
        location: author.location ?? undefined,
        avatar: author.avatar_url ?? undefined,
        journeys: author.journeys,
        places: author.places,
        paths: author.paths,
        distance: author.distance ?? undefined,
        coordinates: author.coordinates ?? undefined,
        status: author.status ?? undefined,
    };
}

export function mapExperienceDtoToChronicle(dto: ApiExperienceDto): Chronicle {
    return {
        id: dto.id,
        title: dto.title,
        location: dto.location,
        coordinates: dto.coordinates,
        excerpt: dto.excerpt,
        content: dto.content,
        author: mapAuthorDtoToTraveler(dto.author),
        readTime: dto.read_time,
        image: dto.image_url,
        tags: dto.tags,
        upvotes: dto.upvotes,
        bookmarked: dto.bookmarked,
    };
}

export function mapExperienceDtosToChronicles(dtos: ApiExperienceDto[]): Chronicle[] {
    return dtos.map(mapExperienceDtoToChronicle);
}
