import { MockExperienceRepository } from "@/src/lib/repositories/experienceRepository";
import type { ExperienceRepository } from "@/src/lib/repositories/experienceRepository";

/**
 * Experiences API backend is deferred during the auth-only backend phase.
 * Always return the mock repository until the feature is rebuilt.
 */
export function createExperienceRepository(): ExperienceRepository {
    return new MockExperienceRepository();
}
