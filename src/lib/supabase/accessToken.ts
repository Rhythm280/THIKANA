import { createClient } from "@/src/lib/supabase/client";

/**
 * Returns the current Supabase access token for authenticated API requests.
 * Reads from the Supabase session store (cookies) — never from localStorage.
 */
export async function getSupabaseAccessToken(): Promise<string | null> {
    const supabase = createClient();
    const { data, error } = await supabase.auth.getSession();

    if (error || !data.session) {
        return null;
    }

    return data.session.access_token;
}
