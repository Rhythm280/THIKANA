
import Image from "next/image";
import { travelerProfile } from "@/src/data/musafir";
import { guestbookMemories, profileFeedMemories } from "@/src/features/guestbook/types";
import { MemoryCard } from "@/src/features/guestbook/components/MemoryCard";
import { GuestbookList } from "@/src/features/guestbook/components/GuestbookList";

import { ClientMemoryMap as MemoryMap } from "@/src/features/guestbook/components/ClientMemoryMap";

export default function ProfilePage() {
    return (
        <div className="space-y-6">
            <div className="overflow-hidden rounded-[2rem] border border-[#3E2723]/[0.08] bg-white/60 shadow-[0_24px_80px_rgba(30,20,10,0.08)] backdrop-blur-md">
                <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[0.9fr_1.1fr] lg:p-10">
                    <div className="flex flex-col gap-6 rounded-[1.75rem] border border-[#3E2723]/[0.08] bg-[#F4F1EA] p-6">
                        <div className="flex items-center gap-4">
                            <Image src={travelerProfile.avatar || "/images/default-avatar.png"} alt={travelerProfile.name} width={72} height={72} className="rounded-full object-cover" style={{ width: 72, height: 72 }} />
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
                <div className="flex min-w-0 flex-col gap-6">
                    <div className="rounded-[2rem] border border-[#3E2723]/[0.08] bg-[#F4F1EA] p-6 shadow-[0_24px_80px_rgba(30,20,10,0.08)]">
                    <h3 className="font-serif text-xl font-semibold text-[#2E241B]">Shared memory cards</h3>
                    <div className="mt-4 space-y-4">
                        {profileFeedMemories.map((memory, index) => (
                            <MemoryCard key={memory.id} memory={memory} priority={index < 2} />
                        ))}
                    </div>
                </div>


                </div>

                <div className="flex min-w-0 flex-col gap-6">
                    <div className="flex min-w-0 flex-col rounded-[2rem] border border-[#3E2723]/[0.08] bg-white/60 p-6 shadow-[0_24px_80px_rgba(30,20,10,0.08)] backdrop-blur-md overflow-hidden h-[450px]">
                        <MemoryMap
                            memories={guestbookMemories}
                        />
                    </div>

                    <div className="flex min-w-0 flex-col rounded-[2rem] border border-[#3E2723]/[0.08] bg-white/60 p-6 shadow-[0_24px_80px_rgba(30,20,10,0.08)] backdrop-blur-md">
                        <div className="pb-5">
                            <h3 className="font-serif text-xl font-semibold text-[#2E241B]">Guestbook Entries</h3>
                            <p className="mt-2 text-sm text-[#2E241B]/70">Notes and reflections left by travelers who crossed your path.</p>
                        </div>
                        <div className="space-y-4">
                            <GuestbookList />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
