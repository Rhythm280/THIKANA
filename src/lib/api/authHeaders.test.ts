import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { withAuthHeaders } from "@/src/lib/api/authHeaders";

describe("withAuthHeaders", () => {
    it("preserves an explicit auth token without calling Supabase", async () => {
        const result = await withAuthHeaders({
            authToken: "explicit-token",
            timeout: 1000,
        });

        assert.equal(result.authToken, "explicit-token");
        assert.equal(result.timeout, 1000);
    });
});
