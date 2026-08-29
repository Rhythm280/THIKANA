"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { usePromiseBoard } from "@/src/features/promise-board/hooks/usePromiseBoard";
import { PromiseFilters } from "@/src/features/promise-board/components/PromiseFilters";
import { PromisePinList } from "@/src/features/promise-board/components/PromisePinList";
import { PromisePinDetail } from "@/src/features/promise-board/components/PromisePinDetail";
import { PromiseForm } from "@/src/features/promise-board/components/PromiseForm";
import styles from "./PromiseBoardClient.module.css";
import type { PromisePin } from "@/src/types";

const MapWrapper = dynamic(
    () => import("@/src/features/promise-board/components/MapComponent").then((mod) => mod.MapComponent),
    { ssr: false, loading: () => <div className="flex h-full items-center justify-center bg-[#e8ddd0] text-sm text-[#3E2723]/50">Loading map…</div> },
);

interface PromiseBoardClientProps {
    initialPins: PromisePin[];
}

export function PromiseBoardClient({ initialPins }: PromiseBoardClientProps) {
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
        refreshPinsForBounds,
        submitError,
    } = usePromiseBoard({ initialPins });

    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 1024);
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    return (
        <div className={styles.promiseBoard}>
            <div className={styles.mapWrapper}>
                <MapWrapper
                    pins={visiblePins}
                    selectedPinId={selectedPinId}
                    onSelectPin={setSelectedPinId}
                    onBoundsChange={refreshPinsForBounds}
                />
            </div>

            {/* Desktop Sidebar */}
            <div className={styles.sidebarWrapper} aria-hidden={isMobile}>
                <div className={styles.sidebar}>
                    <div className={styles.sidebarHeader}>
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

                    <div className={styles.sidebarContent}>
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
                className={styles.fab}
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
                    submitError={submitError}
                    draft={draft}
                    onDraftChange={setDraft}
                    onSubmit={handleSubmit}
                />
            </AnimatePresence>
        </div>
    );
}