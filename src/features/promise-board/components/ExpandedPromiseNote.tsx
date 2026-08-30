"use client";

import { useCallback, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { MapPin, X } from "lucide-react";
import type { PromisePin } from "@/src/features/promise-board/types";
import { getCategoryMeta } from "@/src/features/promise-board/utils/pinStyles";
import { getNoteVisualStyle } from "@/src/features/promise-board/utils/noteVariation";
import styles from "./ExpandedPromiseNote.module.css";

interface ExpandedPromiseNoteProps {
    pin: PromisePin;
    onClose: () => void;
    returnFocusRef?: React.RefObject<HTMLElement | null>;
    fallbackFocusRef?: React.RefObject<HTMLElement | null>;
    prefersReducedMotion: boolean;
}

function restoreFocus(
    returnFocusRef?: React.RefObject<HTMLElement | null>,
    fallbackFocusRef?: React.RefObject<HTMLElement | null>,
) {
    const target = returnFocusRef?.current;
    if (target && document.contains(target)) {
        target.focus();
        return;
    }
    fallbackFocusRef?.current?.focus();
}

export function ExpandedPromiseNote({
    pin,
    onClose,
    returnFocusRef,
    fallbackFocusRef,
    prefersReducedMotion,
}: ExpandedPromiseNoteProps) {
    const closeRef = useRef<HTMLButtonElement>(null);
    const meta = getCategoryMeta(pin.category);
    const visual = getNoteVisualStyle(pin.id, 0, 1);

    const handleClose = useCallback(() => {
        onClose();
        requestAnimationFrame(() => restoreFocus(returnFocusRef, fallbackFocusRef));
    }, [onClose, returnFocusRef, fallbackFocusRef]);

    useEffect(() => {
        closeRef.current?.focus();
    }, [pin.id]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.preventDefault();
                handleClose();
            }
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [handleClose]);

    const Wrapper = prefersReducedMotion ? "div" : motion.div;
    const motionProps = prefersReducedMotion
        ? {}
        : {
              initial: { opacity: 0, scale: 0.92, y: 16 },
              animate: { opacity: 1, scale: 1, y: 0 },
              exit: { opacity: 0, scale: 0.95, y: 8 },
              transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const },
          };

    return (
        <Wrapper
            className={styles.overlay}
            role="dialog"
            aria-modal="true"
            aria-labelledby="expanded-promise-title"
            aria-describedby="expanded-promise-body"
            onClick={(e) => e.stopPropagation()}
            {...motionProps}
        >
            <article
                className={styles.card}
                style={{ "--note-ink": visual.inkColor } as React.CSSProperties}
            >
                <span className={styles.pin} aria-hidden="true" />
                <button
                    ref={closeRef}
                    type="button"
                    className={styles.close}
                    onClick={handleClose}
                    aria-label="Close promise details"
                >
                    <X size={16} aria-hidden="true" />
                </button>

                <span className={styles.category}>{meta.label}</span>
                <h3 id="expanded-promise-title" className={styles.title}>
                    {pin.title}
                </h3>
                <blockquote id="expanded-promise-body" className={styles.body}>
                    &ldquo;{pin.description}&rdquo;
                </blockquote>

                <div className={styles.meta}>
                    <div className={styles.authorBlock}>
                        <div className={styles.avatar} aria-hidden="true">
                            {pin.author.charAt(0)}
                        </div>
                        <div>
                            <p className={styles.authorName}>{pin.author}</p>
                            <p className={styles.location}>
                                <MapPin size={10} aria-hidden="true" />
                                {pin.location}
                            </p>
                        </div>
                    </div>
                    {pin.createdAt ? (
                        <time className={styles.date} dateTime={pin.createdAt}>
                            {pin.createdAt}
                        </time>
                    ) : null}
                </div>
            </article>
        </Wrapper>
    );
}
