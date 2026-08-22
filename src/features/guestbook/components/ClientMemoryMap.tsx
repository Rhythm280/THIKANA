"use client";

import dynamic from "next/dynamic";

export const ClientMemoryMap = dynamic(
    () => import("@/src/features/guestbook/components/MemoryMap").then((mod) => mod.MemoryMap),
    {
        ssr: false,
        loading: () => (
            <div className="h-[calc(100dvh-120px)] min-h-[400px] rounded-[2rem] border border-[#3E2723]/[0.08] bg-[#F4F1EA] flex items-center justify-center">
                <p className="font-serif text-sm text-[#3E2723]/50">Loading memory map…</p>
            </div>
        ),
    },
);
