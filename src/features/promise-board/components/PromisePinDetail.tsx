"use client";

import { MapPin } from "lucide-react";
import { cn } from "@/src/lib/utils";
import type { PromisePin } from "@/src/features/promise-board/types";
import { getCategoryMeta } from "@/src/features/promise-board/utils/pinStyles";
import { AccessibleModal, ModalHeader, ModalBody } from "@/src/components/ui/AccessibleModal";

interface PromisePinDetailProps {
    pin: PromisePin | null;
    onClose: () => void;
}

export function PromisePinDetail({ pin, onClose }: PromisePinDetailProps) {
    if (!pin) return null;

    const meta = getCategoryMeta(pin.category);

    return (
        <AccessibleModal
            isOpen={!!pin}
            onClose={onClose}
            title={pin.title}
            description={`Promise by ${pin.author} at ${pin.location}`}
            size="md"
            closeOnOverlayClick={true}
            closeOnEscape={true}
        >
            <ModalHeader
                title={pin.title}
                description={`Promise by ${pin.author} at ${pin.location}`}
                onClose={onClose}
                action={
                    <span className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white",
                        meta.accent,
                    )}>
                        {meta.emoji} {meta.label}
                    </span>
                }
            />

            <ModalBody className="space-y-6">
                <div className="flex items-center gap-2">
                    <time className="text-xs text-[#3E2723]/40" dateTime={pin.createdAt}>
                        {pin.createdAt}
                    </time>
                </div>

                <blockquote className="font-serif text-base leading-8 text-[#2E241B]/75">
                    &ldquo;{pin.description}&rdquo;
                </blockquote>

                <div className="h-px bg-[#3E2723]/[0.08]" aria-hidden="true" />

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3E2723] text-xs font-semibold text-[#F4F1EA]">
                            {pin.author.charAt(0)}
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-[#2E241B]">{pin.author}</p>
                            <p className="flex items-center gap-1 text-xs text-[#2E241B]/50">
                                <MapPin size={10} aria-hidden="true" />
                                {pin.location}
                            </p>
                        </div>
                    </div>
                    <div className="rounded-xl bg-[#3E2723]/[0.04] px-3 py-2">
                        <p className="text-[10px] uppercase tracking-[0.15em] text-[#3E2723]/40">Coordinates</p>
                        <p className="mt-0.5 font-mono text-xs text-[#2E241B]">
                            {pin.latitude.toFixed(4)}°N, {pin.longitude.toFixed(4)}°E
                        </p>
                    </div>
                </div>
            </ModalBody>
        </AccessibleModal>
    );
}