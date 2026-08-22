import type { PromisePin, PinCategory } from "@/src/data/musafir";

export type { PromisePin, PinCategory };

export type Filter = "all" | PinCategory;

export interface CategoryMeta {
    label: string;
    accent: string;
    bg: string;
    emoji: string;
}

export const CATEGORY_META: Record<PinCategory, CategoryMeta> = {
    tip: { label: "Tip", accent: "bg-[#2C3E2D]", bg: "bg-[#E8F0E8]", emoji: "🧭" },
    warning: { label: "Warning", accent: "bg-[#C85A32]", bg: "bg-[#FDEEE5]", emoji: "⚠️" },
    note: { label: "Note", accent: "bg-[#FFB300]", bg: "bg-[#FFF8E1]", emoji: "📝" },
};

export interface FilterOption {
    value: Filter;
    label: string;
    accent?: string;
    bg?: string;
}

export const FILTER_OPTIONS: FilterOption[] = [
    { value: "all", label: "All" },
    { value: "tip", label: "🧭 Tip", accent: "bg-[#2C3E2D]", bg: "bg-[#E8F0E8]" },
    { value: "warning", label: "⚠️ Warning", accent: "bg-[#C85A32]", bg: "bg-[#FDEEE5]" },
    { value: "note", label: "📝 Note", accent: "bg-[#FFB300]", bg: "bg-[#FFF8E1]" },
];

export interface GeocodeResult {
    latitude: number;
    longitude: number;
}

export interface GeocodeError {
    message: string;
    code?: string;
}

export interface CreatePinDraft {
    title: string;
    location: string;
    category: PinCategory;
    description: string;
}

export interface UsePromiseBoardReturn {
    pins: PromisePin[];
    filter: Filter;
    setFilter: (filter: Filter) => void;
    selectedPinId: string | null;
    setSelectedPinId: (id: string | null) => void;
    visiblePins: PromisePin[];
    selectedPin: PromisePin | null;
    isSubmitting: boolean;
    draft: CreatePinDraft;
    setDraft: (field: keyof CreatePinDraft, value: string) => void;
    showForm: boolean;
    setShowForm: (show: boolean) => void;
    handleSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
    handleRemovePin: (pinId: string) => void;
}