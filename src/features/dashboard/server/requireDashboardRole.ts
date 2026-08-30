import { redirect } from "next/navigation";
import type { AuthContext } from "@/src/features/auth/server/getAuthContext";
import { getAuthContext } from "@/src/features/auth/server/getAuthContext";
import type { AccountRole } from "@/src/features/auth/types";

export async function requireDashboardRole(expectedRole: AccountRole): Promise<AuthContext> {
    const auth = await getAuthContext();

    if (!auth?.profile?.account_type) {
        redirect("/login");
    }

    const accountType = auth.profile.account_type;

    if (accountType !== expectedRole) {
        redirect(accountType === "cafe" ? "/dashboard/cafe" : "/dashboard/wanderer");
    }

    return auth;
}
