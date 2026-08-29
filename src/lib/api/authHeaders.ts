import { getSupabaseAccessToken } from "@/src/lib/supabase/accessToken";
import type { RequestOptions } from "@/src/lib/api/client";

/**
 * Attach a Supabase Bearer token when the browser has an active session.
 * Public endpoints remain callable without a token.
 */
export async function withAuthHeaders(
    options: RequestOptions = {},
): Promise<RequestOptions> {
    if (options.authToken) {
        return options;
    }

    const token = await getSupabaseAccessToken();
    if (!token) {
        return options;
    }

    return {
        ...options,
        authToken: token,
    };
}
