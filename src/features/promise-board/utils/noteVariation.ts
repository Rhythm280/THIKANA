export type NotePaperVariant =
    | "sticky-yellow"
    | "sticky-pink"
    | "sticky-blue"
    | "sticky-mint"
    | "lined"
    | "torn"
    | "strip";

export type PinColor = "red" | "blue" | "green" | "yellow";

export interface NoteVisualStyle {
    variant: NotePaperVariant;
    rotation: number;
    offsetX: number;
    offsetY: number;
    widthRem: number;
    zIndex: number;
    pinColor: PinColor;
    inkColor: string;
}

export interface BoardCanvasDimensions {
    width: number;
    height: number;
}

export interface NoteCanvasPosition {
    x: number;
    y: number;
}

const PAPER_VARIANTS: NotePaperVariant[] = [
    "sticky-yellow",
    "sticky-pink",
    "sticky-blue",
    "sticky-mint",
    "lined",
    "torn",
    "strip",
];

const PIN_COLORS: PinColor[] = ["red", "blue", "green", "yellow"];
const NOTE_WIDTHS = [5.75, 6.25, 6.75, 7.25, 7.75, 8.25];

/** Layout constants (px) */
const NOTE_MAX_WIDTH_PX = 132;
const NOTE_MIN_HEIGHT_PX = 96;
/** Cell step < note size so edges overlap slightly, but each note keeps its own slot */
const OVERLAP_RATIO = 0.8;
const BOARD_PAD_X = 36;
const BOARD_PAD_Y = 44;

function getEffectiveNoteWidth(canvasWidth: number): number {
    if (canvasWidth < 380) return 100;
    if (canvasWidth < 560) return 116;
    return NOTE_MAX_WIDTH_PX;
}

function getEffectiveNoteHeight(canvasWidth: number, total: number): number {
    if (total > 8) return 196;
    if (total > 4) return 132;
    return NOTE_MIN_HEIGHT_PX;
}

function getCellWidth(canvasWidth: number): number {
    return Math.round(getEffectiveNoteWidth(canvasWidth) * OVERLAP_RATIO);
}

function getCellHeight(canvasWidth: number, total: number): number {
    return Math.round(getEffectiveNoteHeight(canvasWidth, total) * OVERLAP_RATIO);
}

function hashString(value: string): number {
    let hash = 0;
    for (let i = 0; i < value.length; i++) {
        hash = (hash * 31 + value.charCodeAt(i)) | 0;
    }
    return Math.abs(hash);
}

/** Deterministic visual style for each promise note on the cork board. */
export function getNoteVisualStyle(
    id: string,
    index: number,
    total: number,
    canvasWidth = 1080,
): NoteVisualStyle {
    const hash = hashString(id);
    const hashB = hashString(`${id}-b`);

    let widthRem = NOTE_WIDTHS[(hash >> 2) % NOTE_WIDTHS.length];
    if (canvasWidth < 380) {
        widthRem = Math.min(widthRem, 6);
    } else if (canvasWidth < 560) {
        widthRem = Math.min(widthRem, 6.75);
    }

    const rotation =
        total >= 10
            ? -3 + (hash % 7)
            : total > 6
              ? -5 + (hash % 11)
              : -7 + (hash % 15);

    const offsetScale = canvasWidth < 400 || total > 8 ? 0.5 : 1;

    return {
        variant: PAPER_VARIANTS[hash % PAPER_VARIANTS.length],
        rotation,
        offsetX: Math.round((((hash >> 3) % 18) - 9) * offsetScale),
        offsetY: Math.round((((hash >> 7) % 14) - 7) * offsetScale),
        widthRem,
        zIndex: Math.max(1, total - index),
        pinColor: PIN_COLORS[(hashB >> 4) % PIN_COLORS.length],
        inkColor: hashB % 4 === 0 ? "#1e3a6e" : "#2a2218",
    };
}

export function isNewlyPinned(createdAt: string): boolean {
    return createdAt === "Just now";
}

/** Minimum cork height so all notes fit when the board grows beyond the viewport. */
export function getBoardContentMinHeight(noteCount: number, canvasWidth = 1080): number {
    if (noteCount <= 0) return 0;

    const cols = getGridCols(noteCount, canvasWidth);
    const rows = Math.ceil(noteCount / cols);

    return Math.max(320, BOARD_PAD_Y + rows * getCellHeight(canvasWidth, noteCount) + 88);
}

function getGridCols(total: number, canvasWidth: number): number {
    const cellWidth = getCellWidth(canvasWidth);
    const maxCols = Math.max(1, Math.floor((canvasWidth - BOARD_PAD_X * 2) / cellWidth));
    const byCount = Math.max(1, Math.ceil(Math.sqrt(total)));

    return Math.min(maxCols, Math.max(1, byCount));
}

/** Cork canvas grows with note count so panning reveals every promise. */
export function getBoardCanvasDimensions(noteCount: number): BoardCanvasDimensions {
    if (noteCount <= 0) {
        return { width: 640, height: 480 };
    }

    const cols = getGridCols(noteCount, 1200);
    const rows = Math.ceil(noteCount / cols);

    return {
        width: Math.max(880, cols * 172 + 140),
        height: Math.max(640, rows * 152 + 180),
    };
}

/** Grid slot per note + organic jitter — partial overlap, never same anchor point */
export function getNoteCanvasPosition(
    id: string,
    index: number,
    total: number,
    canvas: BoardCanvasDimensions,
): NoteCanvasPosition {
    const hash = hashString(id);
    const cols = getGridCols(total, canvas.width);
    const col = index % cols;
    const row = Math.floor(index / cols);
    const cellW = getCellWidth(canvas.width);
    const cellH = getCellHeight(canvas.width, total);

    const jitterScale = canvas.width < 400 || total > 8 ? 0.45 : 1;
    const jitterX = Math.round(((hash % 24) - 12) * jitterScale);
    const jitterY = Math.round((((hash >> 5) % 20) - 10) * jitterScale);

    return {
        x: BOARD_PAD_X + col * cellW + jitterX,
        y: BOARD_PAD_Y + row * cellH + jitterY,
    };
}

/** Pan offset that centers a note in the viewport. */
export function getPanOffsetForNote(
    noteX: number,
    noteY: number,
    viewportW: number,
    viewportH: number,
    canvasW: number,
    canvasH: number,
): { x: number; y: number } {
    const targetX = viewportW / 2 - noteX - 56;
    const targetY = viewportH / 2 - noteY - 48;
    const bounds = getPanConstraints(viewportW, viewportH, canvasW, canvasH);

    return {
        x: Math.min(bounds.right, Math.max(bounds.left, targetX)),
        y: Math.min(bounds.bottom, Math.max(bounds.top, targetY)),
    };
}

export interface PanBounds {
    left: number;
    right: number;
    top: number;
    bottom: number;
}

export function getPanConstraints(
    viewportW: number,
    viewportH: number,
    canvasW: number,
    canvasH: number,
): PanBounds {
    return {
        left: Math.min(0, viewportW - canvasW),
        right: Math.max(0, viewportW - canvasW),
        top: Math.min(0, viewportH - canvasH),
        bottom: Math.max(0, viewportH - canvasH),
    };
}

export function getInitialPanOffset(
    viewportW: number,
    viewportH: number,
    canvasW: number,
    canvasH: number,
): { x: number; y: number } {
    return {
        x: (viewportW - canvasW) / 2,
        y: (viewportH - canvasH) / 2,
    };
}
