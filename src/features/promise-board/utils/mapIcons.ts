import type { PromisePin } from "@/src/features/promise-board/types";
import type { PromiseBoardLocation } from "@/src/features/promise-board/utils/groupPromisesByLocation";
import { divIcon, type LatLngExpression } from "leaflet";
import { getPinStyle, getRotation, truncateDescription } from "@/src/features/promise-board/utils/pinStyles";

function escapeHtml(str: string): string {
    return str
        .replace(/&/g, "\u0026amp;")
        .replace(/</g, "\u0026lt;")
        .replace(/>/g, "\u0026gt;")
        .replace(/"/g, "\u0026quot;")
        .replace(/'/g, "\u0026#39;");
}

export function createBoardMarkerIcon(
    board: PromiseBoardLocation,
    isSelected: boolean,
): ReturnType<typeof divIcon> {
    const count = board.promises.length;
    const shortLabel = escapeHtml(board.label.split(",")[0].trim());
    const selectedClass = isSelected ? "board-marker selected" : "board-marker";

    const html = `
        <div
            class="${selectedClass}"
            role="button"
            tabindex="0"
            aria-label="${shortLabel} promise board, ${count} promise${count === 1 ? "" : "s"}"
        >
            <div class="board-marker__pin" aria-hidden="true"></div>
            <div class="board-marker__body">
                <div class="board-marker__label">${shortLabel}</div>
                <div class="board-marker__count">${count}</div>
            </div>
        </div>
    `;

    return divIcon({
        html,
        className: "bg-transparent border-none",
        iconSize: [120, 72],
        iconAnchor: [60, 72],
    });
}

/** @deprecated Individual sticky-note markers replaced by location board markers. */
export function createStickyNoteIcon(pin: PromisePin, isSelected: boolean): ReturnType<typeof divIcon> {
    const style = getPinStyle(pin.category);
    const rotation = getRotation(pin.id);
    const truncated = truncateDescription(pin.description);

    const safeTitle = escapeHtml(pin.title);
    const safeLocation = escapeHtml(pin.location);
    const safeTruncated = escapeHtml(truncated);

    const html = `
        <div
            class="sticky-note-marker ${isSelected ? "selected" : ""}"
            style="
                transform: rotate(${rotation}deg);
                width: 180px;
                padding: 0;
                position: relative;
                cursor: pointer;
            "
            role="button"
            tabindex="0"
            aria-label="Promise: ${safeTitle}, ${safeLocation}"
        >
            <div style="
                width: 40px;
                height: 10px;
                background: rgba(200, 180, 140, 0.6);
                margin: 0 auto -5px auto;
                border-radius: 1px;
                position: relative;
                z-index: 2;
            "></div>
            <div style="
                background: ${style.bg};
                border-left: 3px solid ${style.accent};
                border-radius: 4px 4px 6px 6px;
                padding: 10px 12px 10px 12px;
                font-family: inherit;
                position: relative;
            ">
                <div style="
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    margin-bottom: 5px;
                ">
                    <span style="font-size: 11px;">${style.emoji}</span>
                    <span style="
                        font-size: 9px;
                        text-transform: uppercase;
                        letter-spacing: 0.1em;
                        color: ${style.accent};
                        font-weight: 600;
                    ">${style.label}</span>
                </div>
                <div style="
                    font-size: 12px;
                    font-weight: 600;
                    color: #2E241B;
                    line-height: 1.3;
                    margin-bottom: 4px;
                ">${safeTitle}</div>
                <div style="
                    font-size: 10.5px;
                    color: rgba(46, 36, 27, 0.65);
                    line-height: 1.45;
                ">${safeTruncated}</div>
                <div style="
                    font-size: 9px;
                    color: rgba(46, 36, 27, 0.45);
                    margin-top: 6px;
                    text-transform: uppercase;
                    letter-spacing: 0.08em;
                ">📍 ${safeLocation}</div>
            </div>
        </div>
    `;

    return divIcon({
        html,
        className: "bg-transparent border-none",
        iconSize: [180, 140],
        iconAnchor: [90, 140],
    });
}

export const MAP_CENTER: LatLngExpression = [28.5, 74.5];
export const MAP_ZOOM = 6;
