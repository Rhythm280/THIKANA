"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { sharedMemories, travelerProfile } from "@/src/data/musafir";

export default function ProfilePage() {
    return (
        <div className="space-y-6">
            <div className="overflow-hidden rounded-[2rem] border border-[#3E2723]/[0.08] bg-white/60 shadow-[0_24px_80px_rgba(30,20,10,0.08)] backdrop-blur-md">
                <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[0.9fr_1.1fr] lg:p-10">
                    <div className="flex flex-col gap-6 rounded-[1.75rem] border border-[#3E2723]/[0.08] bg-[#F4F1EA] p-6">
                        <div className="flex items-center gap-4">
                            <Image src={travelerProfile.avatar} alt={travelerProfile.name} width={72} height={72} className="rounded-full object-cover" style={{ width: 72, height: 72 }} />
                            <div>
                                <p className="text-sm uppercase tracking-[0.3em] text-[#C85A32]">Crossing paths</p>
                                <h1 className="font-serif text-2xl font-semibold text-[#2E241B]">{travelerProfile.name}</h1>
                                <p className="text-sm text-[#1A261B]/70">{travelerProfile.role}</p>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            {[
                                { label: "Journeys taken", value: travelerProfile.journeys },
                                { label: "Places visited", value: travelerProfile.places },
                                { label: "Paths crossed", value: travelerProfile.paths },
                            ].map((stat) => (
                                <div key={stat.label} className="rounded-[1.2rem] border border-[#3E2723]/[0.08] bg-white/70 p-4 text-center">
                                    <p className="text-2xl font-semibold text-[#1A261B]">{stat.value}</p>
                                    <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#1A261B]/70">{stat.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="relative overflow-hidden rounded-[1.75rem] border border-[#3E2723]/[0.08] bg-[#3E2723] p-6 text-[#F4F1EA]">
                        <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#C85A32]">Travel guestbook</p>
                        <h2 className="mt-3 font-serif text-2xl font-semibold">A timeline of memories made while crossing paths.</h2>
                        <p className="mt-4 max-w-xl text-base leading-8 text-[#F4F1EA]/80">
                            Every meeting carries a small weather pattern of its own — a shared tea, a borrowed jacket, an inside joke that still feels new.
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] items-start">
                <div className="rounded-[2rem] border border-[#3E2723]/[0.08] bg-[#F4F1EA] p-6 shadow-[0_24px_80px_rgba(30,20,10,0.08)]">
                    <h3 className="font-serif text-xl font-semibold text-[#2E241B]">Shared memory cards</h3>
                    <div className="mt-4 space-y-4">
                        {sharedMemories.map((memory, index) => (
                            <motion.div
                                key={memory.id}
                                initial={{ opacity: 0, y: 14 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.08 }}
                                className="overflow-hidden rounded-[1.5rem] border border-[#3E2723]/[0.08] bg-white/70"
                            >
                                <Image
                                    src={memory.image}
                                    alt={memory.place}
                                    width={900}
                                    height={480}
                                    className="w-full object-cover"
                                    style={{ width: "100%", height: "auto" }}
                                />
                                <div className="p-4">
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm uppercase tracking-[0.24em] text-[#C85A32]">{memory.createdAt}</p>
                                        <p className="rounded-full bg-[#F4F1EA] px-3 py-1 text-sm text-[#2C3E2D]">Paths crossed {memory.pathsCrossed} times</p>
                                    </div>
                                    <h4 className="mt-3 text-lg font-semibold text-[#1A261B]">{memory.place}</h4>
                                    <p className="mt-2 text-sm leading-7 text-[#1A261B]/75">{memory.note}</p>
                                    <p className="mt-3 text-sm font-semibold text-[#2C3E2D]">Shared with {memory.traveler}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                <div className="lg:sticky lg:top-22 lg:max-h-[calc(100vh-120px)] rounded-[2rem] border border-[#3E2723]/[0.08] bg-white/60 p-6 shadow-[0_24px_80px_rgba(30,20,10,0.08)] backdrop-blur-md">
                    <h3 className="font-serif text-xl font-semibold text-[#2E241B]">Guestbook entries</h3>
                    <div className="mt-5 space-y-4">
                        {[
                            "A warm conversation over chai led to a map of hidden lanes.",
                            "We traded stories by the river until the stars became too bright to ignore.",
                            "One shared glance at the market was enough to spark a full day of wandering.",
                        ].map((entry, index) => (
                            <motion.div
                                key={entry}
                                initial={{ opacity: 0, x: 12 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.08 }}
                                className="rounded-[1.25rem] border border-[#3E2723]/[0.08] bg-[#F4F1EA] p-4 font-serif text-sm leading-7 text-[#2E241B]/70"
                            >
                                {entry}
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
