import type { AccountRole } from "@/src/features/auth/types";

export function rolesMatch(selected: AccountRole, canonical: AccountRole): boolean {
    return selected === canonical;
}

export function roleMismatchMessage(canonical: AccountRole): string {
    if (canonical === "wanderer") {
        return "This account is registered as a Wanderer.";
    }
    return "This account is registered as a Café.";
}
