"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { usePromiseBoard } from "@/src/features/promise-board/hooks/usePromiseBoard";
import { PromiseFilters } from "@/src/features/promise-board/components/PromiseFilters";
import { PromisePinList } from "@/src/features/promise-board/components/PromisePinList";
import { PromisePinDetail } from "@/src/features/promise-board/components/PromisePinDetail";
import { PromiseForm } from "@/src/features/promise-board/components/PromiseForm";

const MapWrapper = dynamic(
    () => import("@/src/features/promise-board/components/MapComponent").then((mod) => mod.MapComponent),
    { ssr: false, loading: () => <div className="flex h-full items-center justify-center bg-[#e8ddd0] text-sm text-[#3E2723]/50">Loading map…</div> },
);

export function PromiseBoardClient() {
    const {
        filter,
        setFilter,
        selectedPinId,
        setSelectedPinId,
        visiblePins,
        selectedPin,
        isSubmitting,
        geocodeError,
        draft,
        setDraft,
        showForm,
        setShowForm,
        handleSubmit,
        handleRemovePin,
    } = usePromiseBoard();

    return (
        <div className="relative flex h-[calc(100vh-73px)] h-[calc(100dvh-73px)] w-full overflow-hidden">
            <div className="absolute inset-0">
                <MapWrapper pins={visiblePins} selectedPinId={selectedPinId} onSelectPin={setSelectedPinId} />
            </div>

            <div className="pointer-events-none relative z-10 flex w-full">
                <div className="pointer-events-auto ml-auto flex w-full max-w-md flex-col gap-0 p-4 sm:p-5">
                    <div className="relative overflow-hidden rounded-t-[1.75rem] border border-[#3E2723]/[0.08] bg-[#F4F1EA]/90 p-5 shadow-[0_16px_60px_rgba(30,20,10,0.12)] backdrop-blur-xl sm:p-6">
                        <div className="noise-overlay rounded-t-[1.75rem]" aria-hidden="true" />
                        <div className="relative z-10">
                            <p className="font-mono text-[10px] uppercase tracking-[0.4em] text-[#C85A32]">
                                Digital Corkboard
                            </p>
                            <h1 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-[#2E241B] sm:text-3xl">
                                The Promise Board
                            </h1>
                            <p className="mt-2 text-sm leading-relaxed text-[#2E241B]/60">
                                Notes, whispers, and guidance left by travelers who walked before you.
                            </p>

                            <PromiseFilters filter={filter} onFilterChange={setFilter} />
                        </div>
                    </div>

                    <div className="flex-1 space-y-0 overflow-y-auto rounded-b-[1.75rem] border border-t-0 border-[#3E2723]/[0.08] bg-[#F4F1EA]/80 p-3 shadow-[0_16px_60px_rgba(30,20,10,0.12)] backdrop-blur-xl sm:max-h-[calc(100dvh-340px)]">
                        <PromisePinList
                            pins={visiblePins}
                            selectedPinId={selectedPinId}
                            onSelectPin={setSelectedPinId}
                            onRemovePin={handleRemovePin}
                        />
                    </div>
                </div>
            </div>

            <AnimatePresence>
                <PromisePinDetail pin={selectedPin} onClose={() => setSelectedPinId(null)} />
            </AnimatePresence>

            <motion.button
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5, type: "spring", stiffness: 260, damping: 20 }}
                onClick={() => setShowForm(true)}
                className="fab-glow fixed bottom-6 right-6 z-40 flex items-center gap-2.5 rounded-full bg-[#C85A32] px-5 py-3.5 text-sm font-semibold uppercase tracking-[0.2em] text-[#F4F1EA] transition-transform duration-200 hover:scale-105 sm:bottom-8 sm:right-8 sm:px-6 sm:py-4"
                aria-label="Create new promise"
            >
                <Plus size={18} strokeWidth={2.5} />
                Leave a Promise
            </motion.button>

            <AnimatePresence>
                <PromiseForm
                    isOpen={showForm}
                    onClose={() => setShowForm(false)}
                    isSubmitting={isSubmitting}
                    geocodeError={geocodeError}
                    draft={draft}
                    onDraftChange={setDraft}
                    onSubmit={handleSubmit}
                />
            </AnimatePresence>
        </div>
    );
}
