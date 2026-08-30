import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getProfileInitials } from "@/src/features/dashboard/server/getWandererDashboardData";

describe("getProfileInitials", () => {
    it("returns two initials for multi-word names", () => {
        assert.equal(getProfileInitials("Asha Verma"), "AV");
    });

    it("returns up to two characters for single names", () => {
        assert.equal(getProfileInitials("Asha"), "AS");
    });

    it("falls back safely for empty values", () => {
        assert.equal(getProfileInitials("   "), "W");
    });
});
