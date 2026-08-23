"use client";

import { motion } from "framer-motion";
import type { GuestbookEntry } from "@/src/types";

interface GuestbookListProps {
    entries: GuestbookEntry[];
}

export function GuestbookList({ entries }: GuestbookListProps) {
    return (
        <>
            {entries.map((entry, index) => (
                <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.08 }}
                    className="flex flex-col gap-3 rounded-[1.25rem] border border-[#3E2723]/[0.08] bg-[#F4F1EA]/80 p-4 transition-colors hover:bg-white/90"
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3E2723] text-xs font-semibold text-[#F4F1EA]">
                                {entry.avatar}
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-[#2E241B]">{entry.name}</p>
                                <p className="text-[10px] uppercase tracking-[0.15em] text-[#C85A32]">{entry.location}</p>
                            </div>
                        </div>
                        <span className="text-[11px] text-[#2E241B]/50">{entry.date}</span>
                    </div>
                    <p className="font-serif text-sm leading-relaxed text-[#2E241B]/80">
                        &ldquo;{entry.message}&rdquo;
                    </p>
                </motion.div>
            ))}
        </>
    );
}