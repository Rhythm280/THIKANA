"use client";

import { useCallback } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import { usePromiseBoard } from "@/src/features/promise-board/hooks/usePromiseBoard";
import { PromiseFilters } from "@/src/features/promise-board/components/PromiseFilters";
import { PromiseForm } from "@/src/features/promise-board/components/PromiseForm";
import { LocationNoticeBoard } from "@/src/features/promise-board/components/LocationNoticeBoard";
import { AccessibleBoardList } from "@/src/features/promise-board/components/AccessibleBoardList";
import { useReducedMotion } from "@/src/hooks/useReducedMotion";
import styles from "./PromiseBoardClient.module.css";
import type { PromisePin } from "@/src/types";

const MapWrapper = dynamic(
    () => import("@/src/features/promise-board/components/MapComponent").then((mod) => mod.MapComponent),
    { ssr: false, loading: () => <div className={styles.mapLoading}>Loading map…</div> },
);

interface PromiseBoardClientProps {
    initialPins: PromisePin[];
}

export function PromiseBoardClient({ initialPins }: PromiseBoardClientProps) {
    const prefersReducedMotion = useReducedMotion();
    const {
        filter,
        setFilter,
        selectedBoardKey,
        selectedBoard,
        expandedPin,
        locationBoards,
        isSubmitting,
        geocodeError,
        submitError,
        draft,
        setDraft,
        showForm,
        openBoard,
        closeBoard,
        selectPin,
        closeExpandedPin,
        openCreateForm,
        closeCreateForm,
        handleSubmit,
        refreshPinsForBounds,
        lastTriggerRef,
    } = usePromiseBoard({ initialPins });

    const handleSelectBoard = useCallback(
        (boardKey: string) => {
            openBoard(boardKey, document.activeElement as HTMLElement);
        },
        [openBoard],
    );

    const handlePinPromise = useCallback(() => {
        openCreateForm(selectedBoard?.label ?? "");
    }, [openCreateForm, selectedBoard?.label]);

    const mapDimmed = !!selectedBoardKey;

    return (
        <>
        <div className={styles.promiseBoard}>
            <header className={styles.pageHeader}>
                <div className={styles.headerContent}>
                    <p className={styles.eyebrow}>Traveler Notice Boards</p>
                    <h1 className={styles.title}>The Promise Board</h1>
                    <p className={styles.intro}>
                        Notes, whispers, and guidance left by Wanderers who walked before you.
                        Tap a location on the map to open its board.
                    </p>
                    <PromiseFilters filter={filter} onFilterChange={setFilter} />
                    {!selectedBoardKey ? (
                        <button
                            type="button"
                            className={styles.headerCta}
                            onClick={() => openCreateForm()}
                        >
                            <Plus size={14} aria-hidden="true" />
                            Pin a Promise
                        </button>
                    ) : null}
                </div>
            </header>

            <div className={styles.mapArea}>
                <AccessibleBoardList
                    boards={locationBoards}
                    selectedBoardKey={selectedBoardKey}
                    onSelectBoard={handleSelectBoard}
                />

                <div
                    className={`${styles.mapWrapper} ${mapDimmed ? styles.mapDimmed : ""}`}
                    aria-hidden={mapDimmed}
                >
                    <MapWrapper
                        boards={locationBoards}
                        selectedBoardKey={selectedBoardKey}
                        onSelectBoard={handleSelectBoard}
                        onBoundsChange={refreshPinsForBounds}
                    />
                </div>

            </div>

        </div>

        <LocationNoticeBoard
            board={selectedBoard}
            expandedPin={expandedPin}
            onCloseBoard={closeBoard}
            onSelectPin={selectPin}
            onClosePin={closeExpandedPin}
            onPinPromise={handlePinPromise}
            prefersReducedMotion={prefersReducedMotion}
            createFormOpen={showForm}
            triggerRef={lastTriggerRef}
        />

        <AnimatePresence>
            <PromiseForm
                isOpen={showForm}
                onClose={closeCreateForm}
                isSubmitting={isSubmitting}
                geocodeError={geocodeError}
                submitError={submitError}
                draft={draft}
                onDraftChange={setDraft}
                onSubmit={handleSubmit}
                elevated={!!selectedBoardKey}
            />
        </AnimatePresence>
        </>
    );
}
