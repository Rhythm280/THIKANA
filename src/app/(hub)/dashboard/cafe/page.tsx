import Link from "next/link";
import type { Metadata } from "next";
import { requireDashboardRole } from "@/src/features/dashboard/server/requireDashboardRole";

export const metadata: Metadata = {
    title: "Café Dashboard — THIKANA",
};

export default async function CafeDashboardPage() {
    await requireDashboardRole("cafe");

    return (
        <div className="mx-auto flex min-h-[50vh] max-w-2xl flex-col justify-center px-4 py-16 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#C85A32]">THIKANA Café</p>
            <h1 className="mt-3 font-serif text-3xl font-semibold text-[#3E2723]">Café dashboard</h1>
            <p className="mt-4 text-base leading-7 text-[#3E2723]/75">
                We&apos;re preparing your THIKANA café space.
            </p>
            <Link
                href="/"
                className="mt-8 inline-flex w-fit items-center rounded-full border border-[#3E2723]/[0.08] bg-white/50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#3E2723]/75 transition hover:border-[#C85A32]/25 hover:text-[#C85A32]"
            >
                Back to Home
            </Link>
        </div>
    );
}
