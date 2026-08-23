"use client";

import { ArrowRight, Compass } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";

export function HeroClient() {
    return (
        <>
            {/* ───── HERO ───── */}
            <section className="relative h-[92vh] min-h-[600px] w-full overflow-hidden bg-[#3E2723]">
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="auto"
                    className="absolute inset-0 h-full w-full object-cover"
                    src="/assets/musafir-door-opening.mp4"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/30 to-[#3E2723]" />

                <div className="noise-overlay" />

                <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
                    <HeroEyebrow />
                    <HeroTitle />
                    <HeroDescription />
                    <HeroCTA />
                </div>

                {/* Scroll indicator */}
                <HeroScrollIndicator />
            </section>
        </>
    );
}

function HeroEyebrow() {
    return (
        <motion.p
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1], delay: 0.2 }}
            className="mb-4 text-center text-[0.65rem] font-medium uppercase tracking-[0.55em] text-[#F4F1EA]/60 sm:text-xs"
        >
            A quiet threshold for curious souls
        </motion.p>
    );
}

function HeroTitle() {
    return (
        <motion.h1
            initial={{ opacity: 0, y: 20, letterSpacing: "0.15em" }}
            animate={{ opacity: 1, y: 0, letterSpacing: "0.4em" }}
            transition={{ duration: 1.4, ease: [0.25, 0.1, 0.25, 1], delay: 0.4 }}
            className="text-center font-serif text-6xl font-semibold text-[#F4F1EA] sm:text-7xl md:text-8xl lg:text-[8.5rem] max-sm:![letter-spacing:0.04em]"
        >
            THIKANA
        </motion.h1>
    );
}

function HeroDescription() {
    return (
        <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.9 }}
            className="mt-6 max-w-xl text-center text-base leading-relaxed text-[#F4F1EA]/75 sm:text-lg md:mt-8 md:max-w-2xl md:text-xl"
        >
            A transient haven for wanderers, storytellers, and offbeat explorers.
        </motion.p>
    );
}

function HeroCTA() {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 1.2 }}
            className="mt-10 flex flex-col items-center gap-4 sm:flex-row"
        >
            <Link
                href="/experiences"
                className="group inline-flex items-center gap-3 rounded-full bg-[#C85A32] px-7 py-3.5 text-sm font-medium uppercase tracking-[0.25em] text-[#F4F1EA] shadow-[0_12px_40px_rgba(200,90,50,0.3)] transition-all duration-300 hover:shadow-[0_16px_56px_rgba(200,90,50,0.45)] hover:brightness-110 sm:px-9 sm:py-4"
            >
                Step Inside
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-7 py-3.5 text-sm font-medium uppercase tracking-[0.25em] text-[#F4F1EA]/90 backdrop-blur-md transition-all duration-300 hover:border-white/25 hover:bg-white/10 sm:px-9 sm:py-4"
            >
                <Compass className="h-4 w-4" />
                Explore Map
            </Link>
        </motion.div>
    );
}

function HeroScrollIndicator() {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2, duration: 1 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
        >
            <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                className="flex flex-col items-center gap-2"
            >
                <span className="text-[10px] uppercase tracking-[0.3em] text-[#F4F1EA]/40">Scroll</span>
                <div className="h-8 w-px bg-gradient-to-b from-[#F4F1EA]/40 to-transparent" />
            </motion.div>
        </motion.div>
    );
}