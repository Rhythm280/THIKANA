import { isApiDataSource } from "@/src/lib/config/dataSource";
import { ApiPromiseRepository } from "@/src/lib/repositories/apiPromiseRepository";
import type { PromiseRepository } from "@/src/lib/repositories/promiseRepository";
import { MockPromiseRepository } from "@/src/lib/repositories/promiseRepository";

export function createPromiseRepository(): PromiseRepository {
    if (isApiDataSource()) {
        return new ApiPromiseRepository();
    }
    return new MockPromiseRepository();
}
