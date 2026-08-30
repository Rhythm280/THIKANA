import { MockPromiseRepository } from "@/src/lib/repositories/promiseRepository";
import type { PromiseRepository } from "@/src/lib/repositories/promiseRepository";

/**
 * Promise Board API backend is deferred during the auth-only backend phase.
 * Always return the mock repository until the feature is rebuilt.
 */
export function createPromiseRepository(): PromiseRepository {
    return new MockPromiseRepository();
}
