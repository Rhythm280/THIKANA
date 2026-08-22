"use client";

import { AnimatePresence, motion } from "framer-motion";
import { MapPin, Trash2 } from "lucide-react";
import { cn } from "@/src/lib/utils";
import type { PromisePin } from "@/src/features/promise-board/types";
import { getCategoryMeta } from "@/src/features/promise-board/utils/pinStyles";

interface PromisePinListProps {
    pins: PromisePin[];
    selectedPinId: string | null;
    onSelectPin: (pinId: string) => void;
    onRemovePin: (pinId: string) => void;
}

export function PromisePinList({ pins, selectedPinId, onSelectPin, onRemovePin }: PromisePinListProps) {
    if (pins.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-center" role="status" aria-live="polite">
                <MapPin className="mb-3 h-8 w-8 text-[#3E2723]/20" />
                <p className="text-sm text-[#3E2723]/40">No notes match this filter.</p>
            </div>
        );
    }

    return (
        <AnimatePresence mode="popLayout">
            {pins.map((pin, index) => {
                const meta = getCategoryMeta(pin.category);
                const isActive = selectedPinId === pin.id;

                return (
                    <motion.div
                        key={pin.id}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ delay: index * 0.04 }}
                        className={cn(
                            "group mb-2 w-full cursor-pointer rounded-2xl border p-4 text-left transition-all duration-200",
                            isActive
                                ? "border-[#C85A32]/40 bg-white shadow-[0_4px_20px_rgba(200,90,50,0.1)]"
                                : "border-[#3E2723]/[0.06] bg-white/60 hover:bg-white/80 hover:shadow-sm",
                        )}
                        onClick={() => onSelectPin(pin.id)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                onSelectPin(pin.id);
                            }
                        }}
                        tabIndex={0}
                        role="button"
                        aria-pressed={isActive}
                        aria-label={`Promise: ${pin.title}, ${pin.location}`}
                    >
                        <div className="flex items-start gap-3">
                            <div className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${meta.accent}`} aria-hidden="true" />
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] uppercase tracking-[0.15em] text-[#3E2723]/50">
                                        {meta.emoji} {meta.label}
                                    </span>
                                    <span className="text-[10px] text-[#3E2723]/30" aria-hidden="true">·</span>
                                    <time className="text-[10px] text-[#3E2723]/40" dateTime={pin.createdAt}>
                                        {pin.createdAt}
                                    </time>
                                </div>
                                <h3 className="mt-1 text-sm font-semibold text-[#2E241B]">{pin.title}</h3>
                                <p className="mt-1 text-xs leading-relaxed text-[#2E241B]/55 line-clamp-2">{pin.description}</p>
                                <div className="mt-2 flex items-center justify-between">
                                    <span className="text-[10px] uppercase tracking-[0.1em] text-[#3E2723]/40">
                                        📍 {pin.location}
                                    </span>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onRemovePin(pin.id);
                                        }}
                                        className="rounded-full px-2 py-0.5 text-[10px] text-[#C85A32]/60 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-[#C85A32]/10 hover:text-[#C85A32]"
                                        aria-label={`Remove promise: ${pin.title}`}
                                    >
                                        <Trash2 size={12} aria-hidden="true" />
                                        <span className="sr-only">Remove</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                );
            })}
        </AnimatePresence>
    );
}