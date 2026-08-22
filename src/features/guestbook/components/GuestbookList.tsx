"use client";

import { motion } from "framer-motion";

export function GuestbookList() {
    const entries = [
        {
            id: "gb-1",
            name: "David K.",
            avatar: "D",
            location: "Spiti Valley",
            date: "3 days ago",
            message: "Our paths crossed at the highest post office in the world. Safe travels ahead.",
        },
        {
            id: "gb-2",
            name: "Sarah M.",
            avatar: "S",
            location: "Nako Village",
            date: "1 week ago",
            message: "Shared a warm fire and stories of the road. Let's cross paths again.",
        },
        {
            id: "gb-3",
            name: "Rahul T.",
            avatar: "R",
            location: "Old Mandi",
            date: "2 weeks ago",
            message: "One shared glance at the market was enough to spark a full day of wandering.",
        },
    ];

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
