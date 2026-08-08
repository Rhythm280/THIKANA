"use client";

import { motion } from "framer-motion";
import { Compass, MapPin, Radio, SendHorizonal } from "lucide-react";
import { useMemo, useState } from "react";

const travelers = [
    { id: 1, name: "Nika", distance: "0.8 km", x: 22, y: 34 },
    { id: 2, name: "Ilan", distance: "1.3 km", x: 68, y: 24 },
    { id: 3, name: "Tara", distance: "2.1 km", x: 44, y: 68 },
];

const broadcasts = [
    { id: 1, message: "Heading out for birdwatching at 6 AM, open to join.", time: "2 mins ago" },
    { id: 2, message: "Anyone nearby for a short tea walk before sunrise?", time: "9 mins ago" },
    { id: 3, message: "I found a tiny lane with the best evening light.", time: "18 mins ago" },
];

export default function ExplorePage() {
    const [activeRoom] = useState("Spiti Valley Cafe");
    const [draft, setDraft] = useState("");

    const nearbyCount = useMemo(() => travelers.length, []);

    return (
        <div className="space-y-6">
            <div className="relative overflow-hidden rounded-[2rem] border border-[#3E2723]/[0.08] bg-white/60 p-6 shadow-[0_24px_70px_rgba(30,20,10,0.06)] backdrop-blur-md sm:p-8">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <p className="mb-3 font-mono text-xs uppercase tracking-[0.35em] text-[#C85A32]">Local Digital Cafe</p>
                        <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#2E241B] sm:text-4xl">
                            A geofenced room for spontaneous crossings and shared plans.
                        </h1>
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#3E2723]/[0.08] bg-[#F4F1EA] px-4 py-2 text-sm text-[#3E2723]">
                        <Radio size={14} />
                        {activeRoom}
                    </div>
                </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
                <div className="overflow-hidden rounded-[2rem] border border-[#3E2723]/[0.08] bg-[#F4F1EA] p-4 shadow-[0_24px_80px_rgba(30,20,10,0.08)]">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm uppercase tracking-[0.25em] text-[#C85A32]">Proximity radar</p>
                            <h2 className="mt-1 text-xl font-semibold text-[#1A261B]">Nearby travelers</h2>
                        </div>
                        <div className="rounded-full bg-white/70 px-3 py-2 text-sm text-[#2C3E2D]">{nearbyCount} in range</div>
                    </div>

                    <div className="relative h-[420px] overflow-hidden rounded-[1.5rem] border border-[#3E2723]/[0.08] bg-[radial-gradient(circle,_rgba(200,90,50,0.1),_transparent_60%)]">
                        <div className="absolute inset-0 bg-[linear-gradient(120deg,_rgba(255,255,255,0.65),_transparent)]" />
                        <div className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#C85A32]/15" />
                        <div className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#C85A32]/15" />
                        <div className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C85A32]/20" />

                        {travelers.map((traveler) => (
                            <motion.div
                                key={traveler.id}
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: traveler.id * 0.08 }}
                                className="absolute"
                                style={{ left: `${traveler.x}%`, top: `${traveler.y}%` }}
                            >
                                <div className="flex items-center gap-2 rounded-full border border-[#2C3E2D]/15 bg-white/80 px-3 py-2 shadow-sm backdrop-blur-sm">
                                    <MapPin size={14} className="text-[#2C3E2D]" />
                                    <div>
                                        <p className="text-sm font-semibold text-[#1A261B]">{traveler.name}</p>
                                        <p className="text-xs text-[#1A261B]/70">{traveler.distance}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                <div className="rounded-[2rem] border border-[#3E2723]/[0.08] bg-white/70 p-4 shadow-[0_24px_80px_rgba(30,20,10,0.08)] backdrop-blur-md">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm uppercase tracking-[0.25em] text-[#C85A32]">Ephemeral feed</p>
                            <h2 className="mt-1 text-xl font-semibold text-[#1A261B]">Live meetups</h2>
                        </div>
                        <div className="rounded-full bg-[#F4F1EA] px-3 py-2 text-sm text-[#2C3E2D]">Now open</div>
                    </div>

                    <div className="space-y-3">
                        {broadcasts.map((broadcast) => (
                            <motion.div
                                key={broadcast.id}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="rounded-[1.25rem] border border-[#2C3E2D]/10 bg-[#F4F1EA] p-4"
                            >
                                <div className="flex items-center gap-2 text-sm text-[#2C3E2D]">
                                    <Compass size={14} />
                                    <span>{broadcast.time}</span>
                                </div>
                                <p className="mt-2 text-sm leading-7 text-[#1A261B]/80">{broadcast.message}</p>
                            </motion.div>
                        ))}
                    </div>

                    <div className="mt-6 rounded-[1.5rem] border border-[#2C3E2D]/10 bg-[#F4F1EA] p-4">
                        <label className="text-sm uppercase tracking-[0.25em] text-[#C85A32]">Send a note</label>
                        <div className="mt-3 flex items-center gap-2">
                            <input
                                value={draft}
                                onChange={(event) => setDraft(event.target.value)}
                                className="flex-1 rounded-full border border-[#2C3E2D]/15 bg-white/70 px-4 py-3 text-sm outline-none"
                                placeholder="Share a meetup invitation"
                            />
                            <button className="rounded-full bg-[#3E2723] p-3 text-[#F4F1EA] transition hover:bg-[#5D4037]">
                                <SendHorizonal size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
