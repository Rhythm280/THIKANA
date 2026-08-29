import { isApiDataSource } from "@/src/lib/config/dataSource";
import { ApiExperienceRepository } from "@/src/lib/repositories/apiExperienceRepository";
import type { ExperienceRepository } from "@/src/lib/repositories/experienceRepository";
import { MockExperienceRepository } from "@/src/lib/repositories/experienceRepository";

export function createExperienceRepository(): ExperienceRepository {
    if (isApiDataSource()) {
        return new ApiExperienceRepository();
    }
    return new MockExperienceRepository();
}
