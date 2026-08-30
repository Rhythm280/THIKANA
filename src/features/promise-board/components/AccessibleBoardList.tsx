"use client";

import type { PromiseBoardLocation } from "@/src/features/promise-board/utils/groupPromisesByLocation";
import styles from "./AccessibleBoardList.module.css";

interface AccessibleBoardListProps {
    boards: PromiseBoardLocation[];
    selectedBoardKey: string | null;
    onSelectBoard: (boardKey: string) => void;
}

export function AccessibleBoardList({
    boards,
    selectedBoardKey,
    onSelectBoard,
}: AccessibleBoardListProps) {
    if (boards.length === 0) {
        return (
            <nav className={styles.nav} aria-label="Promise boards by location">
                <p className={styles.empty}>No promise boards match this filter.</p>
            </nav>
        );
    }

    return (
        <nav className={styles.nav} aria-label="Promise boards by location">
            <h2 className={styles.srOnly}>Location promise boards</h2>
            <p className={styles.hint}>
                Keyboard: browse boards below or use map markers
            </p>
            <ul className={styles.list}>
                {boards.map((board) => {
                    const shortLabel = board.label.split(",")[0].trim();
                    const isSelected = selectedBoardKey === board.key;

                    return (
                        <li key={board.key}>
                            <button
                                type="button"
                                className={styles.boardButton}
                                aria-pressed={isSelected}
                                aria-label={`${board.label}, ${board.promises.length} promise${board.promises.length === 1 ? "" : "s"}`}
                                onClick={() => onSelectBoard(board.key)}
                            >
                                <span className={styles.boardName}>{shortLabel}</span>
                                <span className={styles.boardCount} aria-hidden="true">
                                    {board.promises.length}
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
