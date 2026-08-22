import { CATEGORY_META } from "@/src/features/promise-board/types";

export interface PinStyle {
    accent: string;
    bg: string;
    label: string;
    emoji: string;
}

export const PIN_STYLES: Record<string, PinStyle> = {
    tip: { accent: "#2C3E2D", bg: "#E8F0E8", label: "Tip", emoji: "🧭" },
    warning: { accent: "#C85A32", bg: "#FDEEE5", label: "Warning", emoji: "⚠️" },
    note: { accent: "#FFB300", bg: "#FFF8E1", label: "Note", emoji: "📝" },
};

export function getPinStyle(category: string): PinStyle {
    return PIN_STYLES[category] ?? PIN_STYLES.note;
}

export function getRotation(id: string): number {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
        hash = (hash * 31 + id.charCodeAt(i)) | 0;
    }
    return ((hash % 7) - 3);
}

export function truncateDescription(description: string, maxLength = 55): string {
    return description.length > maxLength ? `${description.slice(0, maxLength)}…` : description;
}

export function getCategoryMeta(category: string) {
    return CATEGORY_META[category as keyof typeof CATEGORY_META] ?? CATEGORY_META.note;
}