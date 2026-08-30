import { createClient } from "@/src/lib/supabase/server";
import type { AuthContext } from "@/src/features/auth/server/getAuthContext";

export interface WandererDashboardData {
    userId: string;
    email: string | undefined;
    displayName: string;
    fullName: string | null;
    accountType: "wanderer";
}

export async function getWandererDashboardData(auth: AuthContext): Promise<WandererDashboardData> {
    const supabase = await createClient();

    const { data: wandererProfile } = await supabase
        .from("wanderer_profiles")
        .select("full_name")
        .eq("user_id", auth.userId)
        .maybeSingle();

    const fullName = wandererProfile?.full_name?.trim() || null;
    const displayName =
        auth.profile?.display_name?.trim() || fullName || auth.email?.split("@")[0] || "Wanderer";

    return {
        userId: auth.userId,
        email: auth.email,
        displayName,
        fullName,
        accountType: "wanderer",
    };
}

export function getProfileInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "W";
    if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}
