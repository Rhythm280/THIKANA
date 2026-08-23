import type { Chronicle } from "@/src/types";

export interface ExperienceRepository {
    getAllExperiences(): Promise<Chronicle[]>;
    getExperienceById(id: string): Promise<Chronicle | null>;
    getFeaturedExperience(): Promise<Chronicle | null>;
}

export class MockExperienceRepository implements ExperienceRepository {
    async getAllExperiences(): Promise<Chronicle[]> {
        const { chronicles } = await import("@/src/data/musafir");
        return chronicles;
    }

    async getExperienceById(id: string): Promise<Chronicle | null> {
        const { chronicles } = await import("@/src/data/musafir");
        return chronicles.find((c) => c.id === id) ?? null;
    }

    async getFeaturedExperience(): Promise<Chronicle | null> {
        const { chronicles } = await import("@/src/data/musafir");
        return chronicles[0] ?? null;
    }
}

export const experienceRepository = new MockExperienceRepository();