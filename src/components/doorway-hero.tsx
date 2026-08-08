"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Compass, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function DoorwayHero() {
    const router = useRouter();
    const [isOpening, setIsOpening] = useState(false);

    const handleOpenDoor = () => {
        setIsOpening(true);
        window.setTimeout(() => router.push("/experiences"), 700);
    };

    return (
        <section className="relative overflow-hidden rounded-[2rem] border border-[#2C3E2D]/15 bg-[#F4F1EA] p-6 shadow-[0_35px_80px_rgba(26,38,27,0.08)] sm:p-10 lg:p-14">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(200,90,50,0.12),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(44,62,45,0.15),_transparent_40%)]" />

            <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="max-w-xl"
                >
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#2C3E2D]/15 bg-white/70 px-3 py-1 text-sm uppercase tracking-[0.28em] text-[#2C3E2D]">
                        <Sparkles size={14} />
                        Entryway to the frontier
                    </div>

                    <p className="mb-4 font-mono text-xs uppercase tracking-[0.35em] text-[#C85A32]">
                        MUSAFIR — A perfect place to relax, connect, share, and feel the stories of other wanderers.
                    </p>

                    <h1 className="text-4xl font-semibold leading-[0.95] text-[#1A261B] sm:text-5xl lg:text-6xl">
                        Step through a doorway built for the road.
                    </h1>

                    <p className="mt-5 max-w-lg text-lg leading-8 text-[#1A261B]/80">
                        Step into the world of travelers & dreamers where every pause becomes a memory and every path is a shared story.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-4">
                        <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleOpenDoor}
                            className="inline-flex items-center gap-2 rounded-full bg-[#2C3E2D] px-6 py-3 text-sm font-semibold tracking-[0.18em] text-[#F4F1EA] uppercase"
                        >
                            Open the Door
                            <ArrowRight size={16} />
                        </motion.button>
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-sm text-[#1A261B]/70">
                            <Compass size={14} />
                            Discover the Chronicles
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.65, delay: 0.1 }}
                    className="relative mx-auto flex w-full max-w-md items-center justify-center"
                >
                    <div className="absolute inset-0 rounded-[2rem] bg-white/40 blur-3xl" />
                    <div className="relative h-[360px] w-full rounded-[2rem] border border-[#2C3E2D]/15 bg-[#F8F4EC] p-4 shadow-inner">
                        <div className="absolute left-6 top-6 h-20 w-20 rounded-full border border-[#2C3E2D]/20" />
                        <div className="absolute bottom-8 left-10 h-24 w-24 rounded-full border border-[#C85A32]/25" />
                        <svg viewBox="0 0 320 380" className="h-full w-full">
                            <rect x="72" y="74" width="176" height="232" rx="24" fill="#F4F1EA" stroke="#2C3E2D" strokeWidth="3" />
                            <path d="M112 74V42C112 28 122 18 136 18H184C198 18 208 28 208 42V74" fill="none" stroke="#2C3E2D" strokeWidth="3" />
                            <path d="M112 236C122 198 141 160 160 160C179 160 198 198 208 236" fill="none" stroke="#C85A32" strokeWidth="4" strokeLinecap="round" />
                            <path d="M95 298C112 285 131 277 160 277C190 277 208 285 225 298" fill="none" stroke="#2C3E2D" strokeWidth="3" strokeLinecap="round" />
                            <path d="M129 111C129 89 145 73 165 73H178C198 73 214 89 214 109V140H129V111Z" fill="#2C3E2D" opacity="0.92" />
                            <path d="M144 119L153 141H186L172 119" fill="#F4F1EA" />
                        </svg>
                        <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#2C3E2D]/15 bg-white/70 px-4 py-2 text-sm uppercase tracking-[0.24em] text-[#2C3E2D]">
                            MUSAFIR
                        </div>
                    </div>
                </motion.div>
            </div>

            <AnimatePresence>
                {isOpening ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-20 flex items-center justify-center bg-[#1A261B]/70 backdrop-blur-sm"
                    >
                        <motion.div
                            initial={{ scaleX: 1 }}
                            animate={{ scaleX: 0.02, opacity: 0.95 }}
                            transition={{ duration: 0.7, ease: "easeInOut" }}
                            className="h-[78%] w-[86%] rounded-[2rem] border border-white/20 bg-[#F4F1EA] shadow-2xl"
                        />
                    </motion.div>
                ) : null}
            </AnimatePresence>
        </section>
    );
}
