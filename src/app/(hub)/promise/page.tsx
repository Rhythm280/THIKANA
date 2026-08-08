"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin, Plus, Sparkles, X } from "lucide-react";
import { useMemo, useState } from "react";
import { promisePins, type PinCategory, type PromisePin } from "@/src/data/musafir";

/* ── Dynamic Map Import (SSR disabled for Leaflet) ────── */

const MapComponent = dynamic(
    () => import("@/src/features/promise-board/components/MapComponent").then((mod) => mod.MapComponent),
    { ssr: false, loading: () => <div className="flex h-full items-center justify-center bg-[#e8ddd0] text-sm text-[#3E2723]/50">Loading map…</div> },
);

/* ── Category Styles ────────────────────────────────────── */

const CATEGORY_META: Record<string, { label: string; accent: string; bg: string; emoji: string }> = {
    tip: { label: "Tip", accent: "bg-[#2C3E2D]", bg: "bg-[#E8F0E8]", emoji: "🧭" },
    warning: { label: "Warning", accent: "bg-[#C85A32]", bg: "bg-[#FDEEE5]", emoji: "⚠️" },
    note: { label: "Note", accent: "bg-[#FFB300]", bg: "bg-[#FFF8E1]", emoji: "📝" },
};

type Filter = "all" | PinCategory;

/* ── Geocode Helper ─────────────────────────────────────── */

async function geocodeLocation(location: string): Promise<{ latitude: number; longitude: number } | null> {
    const query = location.trim();
    if (!query) return null;

    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`,
            { headers: { Accept: "application/json" } },
        );
        if (!response.ok) return null;

        const data = (await response.json()) as Array<{ lat?: string; lon?: string }>;
        const result = data[0];
        if (!result?.lat || !result?.lon) return null;

        return { latitude: Number(result.lat), longitude: Number(result.lon) };
    } catch {
        return null;
    }
}

/* ── Page Component ─────────────────────────────────────── */

export default function PromisePage() {
    const [filter, setFilter] = useState<Filter>("all");
    const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [pins, setPins] = useState<PromisePin[]>(promisePins);
    const [isSubmitting, setIsSubmitting] = useState(false);

    /* ─ Draft state ─ */
    const [draftTitle, setDraftTitle] = useState("");
    const [draftLocation, setDraftLocation] = useState("");
    const [draftCategory, setDraftCategory] = useState<PinCategory>("tip");
    const [draftDescription, setDraftDescription] = useState("");

    /* ─ Computed ─ */
    const visiblePins = useMemo(() => {
        return pins.filter((pin) => filter === "all" || pin.category === filter);
    }, [filter, pins]);

    const selectedPin = useMemo(() => {
        return pins.find((pin) => pin.id === selectedPinId) ?? null;
    }, [pins, selectedPinId]);

    /* ─ Handlers ─ */
    const handleRemovePin = (pinId: string) => {
        setPins((current) => current.filter((pin) => pin.id !== pinId));
        if (selectedPinId === pinId) setSelectedPinId(null);
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!draftTitle.trim() || !draftLocation.trim() || !draftDescription.trim()) return;

        setIsSubmitting(true);

        const coords = await geocodeLocation(draftLocation);
        const fallback = {
            latitude: 26.9038 + (pins.length % 4) * 0.035,
            longitude: 75.1876 + (pins.length % 3) * 0.04,
        };

        const newPin: PromisePin = {
            id: `pin-${Date.now()}`,
            title: draftTitle.trim(),
            category: draftCategory,
            latitude: coords?.latitude ?? fallback.latitude,
            longitude: coords?.longitude ?? fallback.longitude,
            description: draftDescription.trim(),
            location: draftLocation.trim(),
            author: "You",
            createdAt: "Just now",
        };

        setPins((current) => [newPin, ...current]);
        setSelectedPinId(newPin.id);
        setDraftTitle("");
        setDraftLocation("");
        setDraftCategory("tip");
        setDraftDescription("");
        setShowForm(false);
        setIsSubmitting(false);
    };

    return (
        <div className="relative flex h-[calc(100vh-73px)] w-full overflow-hidden">
            {/* ── Map (Full Background) ─ */}
            <div className="absolute inset-0">
                <MapComponent pins={visiblePins} selectedPinId={selectedPinId} onSelectPin={setSelectedPinId} />
            </div>

            {/* ── Floating Sidebar Panel ─ */}
            <div className="pointer-events-none relative z-10 flex w-full">
                <div className="pointer-events-auto ml-auto flex w-full max-w-md flex-col gap-0 p-4 sm:p-5">
                    {/* Header Card */}
                    <div className="relative overflow-hidden rounded-t-[1.75rem] border border-[#3E2723]/[0.08] bg-[#F4F1EA]/90 p-5 shadow-[0_16px_60px_rgba(30,20,10,0.12)] backdrop-blur-xl sm:p-6">
                        <div className="noise-overlay rounded-t-[1.75rem]" />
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

                            {/* Filter Pills */}
                            <div className="mt-4 flex flex-wrap gap-2">
                                {(["all", "tip", "warning", "note"] as Filter[]).map((value) => (
                                    <button
                                        key={value}
                                        onClick={() => setFilter(value)}
                                        className={`rounded-full px-3 py-1.5 text-xs font-medium uppercase tracking-[0.15em] transition-all duration-200 ${
                                            filter === value
                                                ? "bg-[#3E2723] text-[#F4F1EA] shadow-md"
                                                : "bg-white/60 text-[#3E2723] hover:bg-white/80"
                                        }`}
                                    >
                                        {value === "all" ? "All" : CATEGORY_META[value].emoji + " " + CATEGORY_META[value].label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Pin List (scrollable) */}
                    <div className="flex-1 space-y-0 overflow-y-auto rounded-b-[1.75rem] border border-t-0 border-[#3E2723]/[0.08] bg-[#F4F1EA]/80 p-3 shadow-[0_16px_60px_rgba(30,20,10,0.12)] backdrop-blur-xl sm:max-h-[calc(100vh-340px)]">
                        <AnimatePresence mode="popLayout">
                            {visiblePins.map((pin, index) => {
                                const meta = CATEGORY_META[pin.category] ?? CATEGORY_META.note;
                                const isActive = selectedPinId === pin.id;

                                return (
                                    <motion.div
                                        key={pin.id}
                                        layout
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ delay: index * 0.04 }}
                                        onClick={() => setSelectedPinId(pin.id)}
                                        className={`group mb-2 w-full cursor-pointer rounded-2xl border p-4 text-left transition-all duration-200 ${
                                            isActive
                                                ? "border-[#C85A32]/40 bg-white shadow-[0_4px_20px_rgba(200,90,50,0.1)]"
                                                : "border-[#3E2723]/[0.06] bg-white/60 hover:bg-white/80 hover:shadow-sm"
                                        }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            {/* Category accent dot */}
                                            <div className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${meta.accent}`} />
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] uppercase tracking-[0.15em] text-[#3E2723]/50">
                                                        {meta.emoji} {meta.label}
                                                    </span>
                                                    <span className="text-[10px] text-[#3E2723]/30">·</span>
                                                    <span className="text-[10px] text-[#3E2723]/40">{pin.createdAt}</span>
                                                </div>
                                                <h3 className="mt-1 text-sm font-semibold text-[#2E241B]">{pin.title}</h3>
                                                <p className="mt-1 text-xs leading-relaxed text-[#2E241B]/55 line-clamp-2">
                                                    {pin.description}
                                                </p>
                                                <div className="mt-2 flex items-center justify-between">
                                                    <span className="text-[10px] uppercase tracking-[0.1em] text-[#3E2723]/40">
                                                        📍 {pin.location}
                                                    </span>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleRemovePin(pin.id);
                                                        }}
                                                        className="rounded-full px-2 py-0.5 text-[10px] text-[#C85A32]/60 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-[#C85A32]/10 hover:text-[#C85A32]"
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>

                        {visiblePins.length === 0 && (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <MapPin className="mb-3 h-8 w-8 text-[#3E2723]/20" />
                                <p className="text-sm text-[#3E2723]/40">No notes match this filter.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Note Detail Modal ─ */}
            <AnimatePresence>
                {selectedPin && (
                    <motion.div
                        key="detail-modal"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A261B]/70 p-4 backdrop-blur-sm"
                        onClick={() => setSelectedPinId(null)}
                    >
                        <motion.div
                            initial={{ y: 20, scale: 0.97, opacity: 0 }}
                            animate={{ y: 0, scale: 1, opacity: 1 }}
                            exit={{ y: 20, scale: 0.97, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 300, damping: 28 }}
                            className="relative w-full max-w-lg overflow-hidden rounded-[2rem] border border-[#3E2723]/[0.08] bg-[#F4F1EA] shadow-[0_32px_100px_rgba(30,20,10,0.25)]"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Noise texture */}
                            <div className="noise-overlay rounded-[2rem]" />

                            {/* Close button */}
                            <button
                                onClick={() => setSelectedPinId(null)}
                                className="absolute right-4 top-4 z-20 rounded-full bg-white/70 p-2 text-[#3E2723] transition hover:bg-white hover:text-[#C85A32]"
                            >
                                <X size={16} />
                            </button>

                            <div className="relative z-10 p-7 sm:p-8">
                                {/* Category badge */}
                                <div className="flex items-center gap-2">
                                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white ${CATEGORY_META[selectedPin.category]?.accent ?? "bg-[#FFB300]"}`}>
                                        {CATEGORY_META[selectedPin.category]?.emoji} {CATEGORY_META[selectedPin.category]?.label}
                                    </span>
                                    <span className="text-xs text-[#3E2723]/40">{selectedPin.createdAt}</span>
                                </div>

                                {/* Title */}
                                <h2 className="mt-5 font-serif text-2xl font-semibold leading-tight text-[#2E241B] sm:text-3xl">
                                    {selectedPin.title}
                                </h2>

                                {/* Description */}
                                <p className="mt-4 font-serif text-base leading-8 text-[#2E241B]/75">
                                    &ldquo;{selectedPin.description}&rdquo;
                                </p>

                                {/* Divider */}
                                <div className="my-6 h-px bg-[#3E2723]/[0.08]" />

                                {/* Meta */}
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3E2723] text-xs font-semibold text-[#F4F1EA]">
                                            {selectedPin.author.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-[#2E241B]">{selectedPin.author}</p>
                                            <p className="text-xs text-[#2E241B]/50">{selectedPin.location}</p>
                                        </div>
                                    </div>
                                    <div className="rounded-xl bg-[#3E2723]/[0.04] px-3 py-2">
                                        <p className="text-[10px] uppercase tracking-[0.15em] text-[#3E2723]/40">Coordinates</p>
                                        <p className="mt-0.5 font-mono text-xs text-[#2E241B]">
                                            {selectedPin.latitude.toFixed(4)}°N, {selectedPin.longitude.toFixed(4)}°E
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── "Leave a Promise" FAB ─ */}
            <motion.button
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5, type: "spring", stiffness: 260, damping: 20 }}
                onClick={() => setShowForm(true)}
                className="fab-glow fixed bottom-6 right-6 z-40 flex items-center gap-2.5 rounded-full bg-[#C85A32] px-5 py-3.5 text-sm font-semibold uppercase tracking-[0.2em] text-[#F4F1EA] transition-transform duration-200 hover:scale-105 sm:bottom-8 sm:right-8 sm:px-6 sm:py-4"
            >
                <Plus size={18} strokeWidth={2.5} />
                Leave a Promise
            </motion.button>

            {/* ── New Note Form Modal ─ */}
            <AnimatePresence>
                {showForm && (
                    <motion.div
                        key="form-modal"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A261B]/70 p-4 backdrop-blur-sm"
                        onClick={() => setShowForm(false)}
                    >
                        <motion.div
                            initial={{ y: 24, scale: 0.97, opacity: 0 }}
                            animate={{ y: 0, scale: 1, opacity: 1 }}
                            exit={{ y: 24, scale: 0.97, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 300, damping: 28 }}
                            className="relative w-full max-w-xl overflow-hidden rounded-[2rem] border border-[#3E2723]/[0.08] bg-[#F4F1EA] shadow-[0_32px_100px_rgba(30,20,10,0.25)]"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="noise-overlay rounded-[2rem]" />

                            {/* Close */}
                            <button
                                onClick={() => setShowForm(false)}
                                className="absolute right-4 top-4 z-20 rounded-full bg-white/70 p-2 text-[#3E2723] transition hover:bg-white hover:text-[#C85A32]"
                            >
                                <X size={16} />
                            </button>

                            <div className="relative z-10 p-7 sm:p-8">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#C85A32]/10">
                                        <Sparkles size={18} className="text-[#C85A32]" />
                                    </div>
                                    <div>
                                        <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-[#C85A32]">New Note</p>
                                        <h2 className="font-serif text-xl font-semibold text-[#2E241B]">Leave a mark for the next traveler</h2>
                                    </div>
                                </div>

                                <form className="mt-6 space-y-3" onSubmit={handleSubmit}>
                                    <input
                                        value={draftTitle}
                                        onChange={(e) => setDraftTitle(e.target.value)}
                                        className="w-full rounded-xl border border-[#3E2723]/[0.08] bg-white/60 px-4 py-3 text-sm text-[#2E241B] outline-none placeholder:text-[#3E2723]/35 focus:border-[#C85A32]/30 focus:ring-1 focus:ring-[#C85A32]/20 transition"
                                        placeholder="Give your note a title"
                                    />
                                    <input
                                        value={draftLocation}
                                        onChange={(e) => setDraftLocation(e.target.value)}
                                        className="w-full rounded-xl border border-[#3E2723]/[0.08] bg-white/60 px-4 py-3 text-sm text-[#2E241B] outline-none placeholder:text-[#3E2723]/35 focus:border-[#C85A32]/30 focus:ring-1 focus:ring-[#C85A32]/20 transition"
                                        placeholder="Location (e.g., Spiti Valley, Himachal)"
                                    />

                                    {/* Category select */}
                                    <div className="flex gap-2">
                                        {(["tip", "warning", "note"] as PinCategory[]).map((cat) => (
                                            <button
                                                key={cat}
                                                type="button"
                                                onClick={() => setDraftCategory(cat)}
                                                className={`flex-1 rounded-xl border px-3 py-2.5 text-xs font-medium uppercase tracking-[0.15em] transition ${
                                                    draftCategory === cat
                                                        ? `${CATEGORY_META[cat].bg} border-current text-[#2E241B] shadow-sm`
                                                        : "border-[#3E2723]/[0.06] bg-white/40 text-[#3E2723]/50 hover:bg-white/60"
                                                }`}
                                            >
                                                {CATEGORY_META[cat].emoji} {CATEGORY_META[cat].label}
                                            </button>
                                        ))}
                                    </div>

                                    <textarea
                                        value={draftDescription}
                                        onChange={(e) => setDraftDescription(e.target.value)}
                                        className="min-h-24 w-full rounded-xl border border-[#3E2723]/[0.08] bg-white/60 px-4 py-3 text-sm text-[#2E241B] outline-none placeholder:text-[#3E2723]/35 focus:border-[#C85A32]/30 focus:ring-1 focus:ring-[#C85A32]/20 transition"
                                        placeholder="Share a detail for the next wanderer…"
                                    />

                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full rounded-xl bg-[#C85A32] px-5 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#F4F1EA] shadow-[0_4px_16px_rgba(200,90,50,0.25)] transition-all duration-200 hover:brightness-110 hover:shadow-[0_6px_24px_rgba(200,90,50,0.35)] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {isSubmitting ? "Finding location…" : "Pin This Note"}
                                    </button>
                                </form>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
