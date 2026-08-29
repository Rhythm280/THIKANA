import { NextResponse } from "next/server";
import { createClient } from "@/src/lib/supabase/server";

const SAFE_REDIRECTS = new Set(["/", "/connect", "/login", "/register"]);

function resolveRedirectPath(next: string | null): string {
    if (!next || !next.startsWith("/") || next.startsWith("//")) {
        return "/";
    }

    const pathname = next.split("?")[0]?.split("#")[0] ?? "/";
    if (!SAFE_REDIRECTS.has(pathname)) {
        return "/";
    }

    return pathname;
}

export async function GET(request: Request) {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get("code");
    const next = requestUrl.searchParams.get("next");

    if (code) {
        const supabase = await createClient();
        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (!error) {
            return NextResponse.redirect(new URL(resolveRedirectPath(next), requestUrl.origin));
        }
    }

    return NextResponse.redirect(new URL("/login", requestUrl.origin));
}
