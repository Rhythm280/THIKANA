import { createExperienceRepository } from "@/src/lib/repositories/createExperienceRepository";
import type { Chronicle } from "@/src/types";

const experienceRepository = createExperienceRepository();

export interface ExperienceService {
    getAllExperiences(): Promise<Chronicle[]>;
    getExperienceById(id: string): Promise<Chronicle | null>;
    getFeaturedExperience(): Promise<Chronicle | null>;
}

export class ExperienceServiceImpl implements ExperienceService {
    async getAllExperiences(): Promise<Chronicle[]> {
        return experienceRepository.getAllExperiences();
    }

    async getExperienceById(id: string): Promise<Chronicle | null> {
        return experienceRepository.getExperienceById(id);
    }

    async getFeaturedExperience(): Promise<Chronicle | null> {
        return experienceRepository.getFeaturedExperience();
    }
}

export const experienceService = new ExperienceServiceImpl();