"use client";

import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";
import type { PromisePin } from "@/src/features/promise-board/types";
import { truncateDescription } from "@/src/features/promise-board/utils/pinStyles";
import {
    getNoteVisualStyle,
    type NotePaperVariant,
    type PinColor,
} from "@/src/features/promise-board/utils/noteVariation";
import styles from "./PinnedPromiseNote.module.css";

interface PinnedPromiseNoteProps {
    pin: PromisePin;
    index: number;
    total: number;
    onSelect: (pinId: string, trigger: HTMLElement) => void;
    prefersReducedMotion: boolean;
    animateEntrance?: boolean;
}

const VARIANT_CLASS: Record<NotePaperVariant, string> = {
    "sticky-yellow": styles.variantStickyYellow,
    "sticky-pink": styles.variantStickyPink,
    "sticky-blue": styles.variantStickyBlue,
    "sticky-mint": styles.variantStickyMint,
    lined: styles.variantLined,
    torn: styles.variantTorn,
    strip: styles.variantStrip,
};

const PIN_CLASS: Record<PinColor, string> = {
    red: styles.pinRed,
    blue: styles.pinBlue,
    green: styles.pinGreen,
    yellow: styles.pinYellow,
};

export function PinnedPromiseNote({
    pin,
    index,
    total,
    onSelect,
    prefersReducedMotion,
    animateEntrance = false,
}: PinnedPromiseNoteProps) {
    const visual = getNoteVisualStyle(pin.id, index, total);
    const promiseText = truncateDescription(pin.description, visual.variant === "strip" ? 48 : 72);

    const noteStyle = {
        "--note-rotation": `${visual.rotation}deg`,
        "--note-width": `${visual.widthRem}rem`,
        "--note-z": visual.zIndex,
        "--note-ink": visual.inkColor,
    } as React.CSSProperties;

    const className = cn(
        styles.note,
        VARIANT_CLASS[visual.variant],
        animateEntrance && styles.noteNew,
    );

    const label = `${pin.author}: ${pin.description.slice(0, 50)}`;

    const content = (
        <>
            <span className={cn(styles.pin, PIN_CLASS[visual.pinColor])} aria-hidden="true" />
            <p className={styles.handwriting}>{promiseText}</p>
            <span className={styles.author}>— {pin.author}</span>
            <span className="sr-only">{pin.category}</span>
        </>
    );

    if (animateEntrance && !prefersReducedMotion) {
        return (
            <motion.button
                type="button"
                className={className}
                style={noteStyle}
                onClick={(event) => onSelect(pin.id, event.currentTarget)}
                aria-label={label}
                initial={{ scale: 0.85, y: -16, rotate: visual.rotation + 6 }}
                animate={{ scale: 1, y: 0, rotate: visual.rotation, opacity: 1 }}
                transition={{ type: "spring", stiffness: 320, damping: 22 }}
            >
                {content}
            </motion.button>
        );
    }

    return (
        <button
            type="button"
            className={className}
            style={noteStyle}
            onClick={(event) => onSelect(pin.id, event.currentTarget)}
            aria-label={label}
        >
            {content}
        </button>
    );
}
