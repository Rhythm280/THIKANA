"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Plus } from "lucide-react";
import { useClientMounted } from "@/src/hooks/useClientMounted";
import type { PromiseBoardLocation } from "@/src/features/promise-board/utils/groupPromisesByLocation";
import type { PromisePin } from "@/src/types";
import { PinnedPromiseNote } from "@/src/features/promise-board/components/PinnedPromiseNote";
import { ExpandedPromiseNote } from "@/src/features/promise-board/components/ExpandedPromiseNote";
import {
    getBoardContentMinHeight,
    getNoteCanvasPosition,
    getNoteVisualStyle,
} from "@/src/features/promise-board/utils/noteVariation";
import styles from "./LocationNoticeBoard.module.css";

interface BoardNotesCanvasProps {
    promises: PromisePin[];
    onSelectPin: (pinId: string, trigger: HTMLElement) => void;
    onPinPromise: () => void;
    prefersReducedMotion: boolean;
    newestPinId: string | null;
}

function BoardNotesCanvas({
    promises,
    onSelectPin,
    onPinPromise,
    prefersReducedMotion,
    newestPinId,
}: BoardNotesCanvasProps) {
    const corkRef = useRef<HTMLDivElement>(null);
    const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
    const contentMinHeight = getBoardContentMinHeight(
        promises.length,
        canvasSize.width || 1080,
    );

    useEffect(() => {
        const el = corkRef.current;
        if (!el) return;

        const updateSize = () => {
            setCanvasSize({ width: el.clientWidth, height: el.clientHeight });
        };

        updateSize();
        const observer = new ResizeObserver(updateSize);
        observer.observe(el);

        return () => observer.disconnect();
    }, [promises.length, contentMinHeight]);

    const canvas = {
        width: canvasSize.width || 1200,
        height: Math.max(canvasSize.height, contentMinHeight),
    };

    return (
        <div className={styles.boardFrame}>
            <div
                ref={corkRef}
                className={styles.corkCanvas}
            >
                <div className={styles.corkTexture} aria-hidden="true" />

                <div className={styles.notesScroll}>
                    <div
                        className={styles.notesLayer}
                        style={{ minHeight: contentMinHeight }}
                    >
                        {canvasSize.width > 0
                            ? promises.map((pin, index) => {
                            const position = getNoteCanvasPosition(pin.id, index, promises.length, canvas);
                            const visual = getNoteVisualStyle(pin.id, index, promises.length, canvas.width);
                            const isNew = pin.id === newestPinId;

                            return (
                                <div
                                    key={pin.id}
                                    id={isNew ? "newest-promise-note" : undefined}
                                    className={styles.noteAnchor}
                                style={{
                                    left: position.x + visual.offsetX,
                                    top: position.y + visual.offsetY,
                                        width: `${visual.widthRem}rem`,
                                        zIndex: isNew ? 200 : visual.zIndex,
                                    }}
                                >
                                    <PinnedPromiseNote
                                        pin={pin}
                                        index={index}
                                        total={promises.length}
                                        onSelect={(pinId, trigger) => onSelectPin(pinId, trigger)}
                                        prefersReducedMotion={prefersReducedMotion}
                                        animateEntrance={isNew}
                                    />
                                </div>
                            );
                        })
                            : null}
                    </div>
                </div>

                <div className={styles.boardActions}>
                    <button
                        type="button"
                        className={styles.pinCta}
                        onClick={(event) => {
                            event.stopPropagation();
                            onPinPromise();
                        }}
                    >
                        <span className={styles.pinCtaIcon} aria-hidden="true">
                            <Plus size={14} strokeWidth={2.5} />
                        </span>
                        <span className={styles.pinCtaLabel}>Pin a Promise</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

interface LocationNoticeBoardProps {
    board: PromiseBoardLocation | null;
    expandedPin: PromisePin | null;
    onCloseBoard: () => void;
    onSelectPin: (pinId: string) => void;
    onClosePin: () => void;
    onPinPromise: () => void;
    prefersReducedMotion: boolean;
    createFormOpen?: boolean;
    triggerRef?: React.RefObject<HTMLElement | null>;
}

export function LocationNoticeBoard({
    board,
    expandedPin,
    onCloseBoard,
    onSelectPin,
    onClosePin,
    onPinPromise,
    prefersReducedMotion,
    createFormOpen = false,
    triggerRef,
}: LocationNoticeBoardProps) {
    const backRef = useRef<HTMLButtonElement>(null);
    const expandedPinTriggerRef = useRef<HTMLElement | null>(null);
    const previousFocus = useRef<HTMLElement | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const prevPromiseIdsRef = useRef<string[]>([]);
    const [newestPinState, setNewestPinState] = useState<{ boardKey: string; pinId: string } | null>(
        null,
    );
    const mounted = useClientMounted();

    const promises = board?.promises ?? [];
    const locationName = board?.label.split(",")[0].trim() ?? "";
    const isOpen = !!board;
    const newestPinId =
        board && newestPinState?.boardKey === board.key ? newestPinState.pinId : null;

    useEffect(() => {
        if (!board) {
            prevPromiseIdsRef.current = [];
            return;
        }

        const currentIds = promises.map((pin) => pin.id);
        const addedId = currentIds.find((id) => !prevPromiseIdsRef.current.includes(id));

        if (addedId) {
            setNewestPinState({ boardKey: board.key, pinId: addedId });
            const timer = setTimeout(() => {
                document.getElementById("newest-promise-note")?.scrollIntoView({
                    behavior: "smooth",
                    block: "center",
                    inline: "center",
                });
                setNewestPinState(null);
            }, 120);
            prevPromiseIdsRef.current = currentIds;
            return () => clearTimeout(timer);
        }

        prevPromiseIdsRef.current = currentIds;
    }, [board, promises]);

    const handleSelectPin = (pinId: string, trigger: HTMLElement) => {
        expandedPinTriggerRef.current = trigger;
        onSelectPin(pinId);
    };

    useEffect(() => {
        if (!board) return;

        previousFocus.current = document.activeElement as HTMLElement;
        const triggerElement = triggerRef?.current;
        document.body.style.overflow = "hidden";
        document.body.classList.add("promise-board-open");

        const timer = setTimeout(() => {
            backRef.current?.focus();
        }, prefersReducedMotion ? 0 : 150);

        return () => {
            clearTimeout(timer);
            document.body.style.overflow = "";
            document.body.classList.remove("promise-board-open");
            if (triggerElement) {
                triggerElement.focus();
            } else {
                previousFocus.current?.focus();
            }
        };
    }, [board, prefersReducedMotion, triggerRef]);

    useEffect(() => {
        if (!board || createFormOpen || expandedPin) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key !== "Escape") return;
            e.preventDefault();
            onCloseBoard();
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [board, createFormOpen, expandedPin, onCloseBoard]);

    const entrance = prefersReducedMotion
        ? {}
        : {
              initial: { opacity: 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0 },
              transition: { duration: 0.28 },
          };

    return mounted
        ? createPortal(
              <AnimatePresence>
                  {isOpen && board ? (
                      <motion.div
                          className={styles.fullscreen}
                          role="dialog"
                          aria-modal="true"
                          aria-labelledby="notice-board-title"
                          aria-describedby="notice-board-desc"
                          {...entrance}
                      >
                          <header className={styles.toolbar}>
                              <div className={styles.toolbarStart}>
                                  <button
                                      ref={backRef}
                                      type="button"
                                      className={styles.backButton}
                                      onClick={onCloseBoard}
                                      aria-label="Back to map"
                                  >
                                      <ArrowLeft size={18} strokeWidth={2.25} aria-hidden="true" />
                                      <span className={styles.backButtonLabel}>Back to map</span>
                                      <span className={styles.backButtonLabelShort}>Back</span>
                                  </button>
                              </div>

                              <div className={styles.toolbarMain}>
                                  <h2 id="notice-board-title" className={styles.signTitle}>
                                      <span className={styles.signLocation}>{locationName}</span>
                                      <span className={styles.signDivider}>— Promise Board —</span>
                                  </h2>
                                  <p id="notice-board-desc" className={styles.signSubtitle}>
                                      {promises.length === 0
                                          ? "Nothing has been pinned here yet."
                                          : promises.length === 1
                                            ? "1 thing Wanderers left behind"
                                            : `${promises.length} things Wanderers left behind`}
                                  </p>
                              </div>

                              <div className={styles.toolbarEnd} aria-hidden="true" />
                          </header>

                          <div className={styles.boardArea}>
                              <div ref={scrollRef} className={styles.boardScroll}>
                                  <div className={styles.boardScrollInner}>
                                      <div className={styles.boardContainer}>
                                          {promises.length === 0 ? (
                                              <div className={styles.boardFrame}>
                                                  <div className={styles.emptyCanvas}>
                                                      <p className={styles.emptyText}>
                                                          Be the first Wanderer to leave something behind.
                                                      </p>
                                                      <div className={styles.boardActions}>
                                                          <button
                                                              type="button"
                                                              className={styles.pinCta}
                                                              onClick={(event) => {
                                                                  event.stopPropagation();
                                                                  onPinPromise();
                                                              }}
                                                          >
                                                              <span className={styles.pinCtaIcon} aria-hidden="true">
                                                                  <Plus size={14} strokeWidth={2.5} />
                                                              </span>
                                                              <span className={styles.pinCtaLabel}>Pin a Promise</span>
                                                          </button>
                                                      </div>
                                                  </div>
                                              </div>
                                          ) : (
                                              <BoardNotesCanvas
                                                  promises={promises}
                                                  onSelectPin={handleSelectPin}
                                                  onPinPromise={onPinPromise}
                                                  prefersReducedMotion={prefersReducedMotion}
                                                  newestPinId={newestPinId}
                                              />
                                          )}
                                      </div>
                                  </div>
                              </div>
                          </div>

                          <AnimatePresence mode="wait">
                              {expandedPin ? (
                                  <ExpandedPromiseNote
                                      key={expandedPin.id}
                                      pin={expandedPin}
                                      onClose={onClosePin}
                                      returnFocusRef={expandedPinTriggerRef}
                                      fallbackFocusRef={backRef}
                                      prefersReducedMotion={prefersReducedMotion}
                                  />
                              ) : null}
                          </AnimatePresence>
                      </motion.div>
                  ) : null}
              </AnimatePresence>,
              document.body,
          )
        : null;
}
