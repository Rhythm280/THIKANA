"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { MapPin, Footprints } from "lucide-react";
import { cn } from "@/src/lib/utils";
import type { Memory } from "@/src/features/guestbook/types";
import { useReducedMotion } from "@/src/hooks";

interface MemoryCardProps {
    memory: Memory;
    isActive?: boolean;
    onClick?: () => void;
}

export function MemoryCard({ memory, isActive, onClick }: MemoryCardProps) {
    const prefersReducedMotion = useReducedMotion();

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
            className={cn(
                "group relative overflow-hidden rounded-[2rem] border bg-white/70 transition-all duration-300",
                isActive
                    ? "border-2 border-[#C85A32] shadow-[0_0_20px_rgba(200,90,50,0.25)] ring-2 ring-[#C85A32]/30"
                    : "border-[#3E2723]/[0.08] hover:border-[#C85A32]/30 hover:shadow-[0_16px_40px_rgba(30,20,10,0.1)]",
            )}
            onClick={onClick}
            role={onClick ? "button" : undefined}
            tabIndex={onClick ? 0 : undefined}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick?.(); } }}
        >
            {/* Proximity indicator */}
            {memory.isActiveProximity && (
                <motion.div
                    initial={false}
                    animate={prefersReducedMotion ? { opacity: 1 } : { opacity: [0.6, 1, 0.6] }}
                    transition={prefersReducedMotion ? { duration: 0.01 } : { duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-0 bg-gradient-to-r from-[#C85A32]/10 via-transparent to-[#C85A32]/10 pointer-events-none"
                    aria-hidden="true"
                />
            )}

            {/* Image */}
            <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                    src={memory.image}
                    alt={memory.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 45vw"
                    className={cn(
                        "object-cover transition-transform duration-700",
                        isActive ? "scale-100" : "group-hover:scale-[1.02]"
                    )}
                />
                {isActive && (
                    <div className="absolute inset-0 border-4 border-[#C85A32]/50 pointer-events-none" aria-hidden="true" />
                )}
                {memory.isActiveProximity && (
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-[#C85A32] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#F4F1EA] shadow-[0_4px_12px_rgba(200,90,50,0.4)]" aria-live="polite">
                        <span className="relative" aria-hidden="true">
                            <motion.span
                                initial={false}
                                animate={prefersReducedMotion ? { opacity: 1 } : { opacity: [0.4, 1, 0.4] }}
                                transition={prefersReducedMotion ? { duration: 0.01 } : { duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                                className="h-1.5 w-1.5 rounded-full bg-[#F4F1EA]"
                            />
                        </span>
                        Nearby now
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
                {/* Meta row */}
                <div className="flex flex-wrap items-center gap-3 text-sm">
                    <time className="flex items-center gap-1.5 text-[#C85A32] font-medium uppercase tracking-[0.15em]" dateTime={memory.timestamp}>
                        <MapPin size={12} aria-hidden="true" />
                        {memory.timestamp}
                    </time>
                    <span className="flex items-center gap-1.5 rounded-full bg-[#F4F1EA] px-3 py-1 text-[#2C3E2D]">
                        <Footprints size={12} aria-hidden="true" />
                        Paths crossed {memory.pathsCrossed} {memory.pathsCrossed === 1 ? "time" : "times"}
                    </span>
                </div>

                {/* Location */}
                <h3 className="font-serif text-xl font-semibold text-[#2E241B] group-hover:text-[#C85A32] transition-colors">
                    {memory.location}
                </h3>

                {/* Story */}
                <blockquote className="font-serif text-base leading-8 text-[#2E241B]/80 border-l-4 border-[#C85A32]/20 pl-4 italic">
                    &ldquo;{memory.story}&rdquo;
                </blockquote>

                {/* Traveler */}
                <div className="flex items-center gap-3 pt-2 border-t border-[#3E2723]/[0.08]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3E2723] text-xs font-semibold text-[#F4F1EA]">
                        {memory.traveler.charAt(0)}
                    </div>
                    <div>
                        <p className="font-semibold text-[#2E241B]">{memory.traveler}</p>
                        <p className="text-xs text-[#3E2723]/60">{memory.travelerRole}</p>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}