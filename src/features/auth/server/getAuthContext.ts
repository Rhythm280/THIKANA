import { createClient } from "@/src/lib/supabase/server";
import type { UserProfile } from "@/src/features/auth/services/authService";

export interface AuthContext {
    userId: string;
    email: string | undefined;
    profile: UserProfile | null;
}

export async function getAuthContext(): Promise<AuthContext | null> {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
        return null;
    }

    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, account_type, display_name, created_at, updated_at")
        .eq("id", data.user.id)
        .maybeSingle();

    if (profileError) {
        return {
            userId: data.user.id,
            email: data.user.email,
            profile: null,
        };
    }

    return {
        userId: data.user.id,
        email: data.user.email,
        profile: (profile as UserProfile | null) ?? null,
    };
}
