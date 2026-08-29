import { apiClient, ApiError } from "@/src/lib/api/client";
import type { ApiExperienceDto, ApiPaginatedExperienceDto } from "@/src/lib/api/dto/experience";
import { mapExperienceDtoToChronicle, mapExperienceDtosToChronicles } from "@/src/lib/api/mappers/experienceMapper";
import type { ExperienceRepository } from "@/src/lib/repositories/experienceRepository";
import type { Chronicle } from "@/src/types";

const EXPERIENCES_PATH = "/experiences";
const DEFAULT_PAGE_SIZE = "100";

export class ApiExperienceRepository implements ExperienceRepository {
    async getAllExperiences(): Promise<Chronicle[]> {
        const response = await apiClient.get<ApiPaginatedExperienceDto>(EXPERIENCES_PATH, {
            params: { page: "1", page_size: DEFAULT_PAGE_SIZE },
        });
        return mapExperienceDtosToChronicles(response.data ?? []);
    }

    async getExperienceById(id: string): Promise<Chronicle | null> {
        try {
            const dto = await apiClient.get<ApiExperienceDto>(`${EXPERIENCES_PATH}/${id}`);
            return mapExperienceDtoToChronicle(dto);
        } catch (error) {
            if (error instanceof ApiError && error.status === 404) {
                return null;
            }
            throw error;
        }
    }

    async getFeaturedExperience(): Promise<Chronicle | null> {
        const dto = await apiClient.get<ApiExperienceDto | null>(`${EXPERIENCES_PATH}/featured`);
        if (dto === null) {
            return null;
        }
        return mapExperienceDtoToChronicle(dto);
    }
}
