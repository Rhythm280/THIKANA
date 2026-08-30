"use client";

import { Sparkles, AlertCircle } from "lucide-react";
import { FILTER_OPTIONS } from "@/src/features/promise-board/types";
import { cn } from "@/src/lib/utils";
import { AccessibleModal, ModalHeader, ModalBody, ModalFooter } from "@/src/components/ui/AccessibleModal";

interface PromiseFormProps {
    isOpen: boolean;
    onClose: () => void;
    isSubmitting: boolean;
    geocodeError: string | null;
    submitError?: string | null;
    draft: {
        title: string;
        location: string;
        category: "tip" | "warning" | "note";
        description: string;
    };
    onDraftChange: (field: "title" | "location" | "category" | "description", value: string) => void;
    onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
    elevated?: boolean;
}

export function PromiseForm({ isOpen, onClose, isSubmitting, geocodeError, submitError, draft, onDraftChange, onSubmit, elevated = false }: PromiseFormProps) {
    return (
        <AccessibleModal
            isOpen={isOpen}
            onClose={onClose}
            title="Leave a mark for the next traveler"
            description="Share a note, tip, or warning for future wanderers."
            size="lg"
            overlayClassName={elevated ? "z-[250]" : undefined}
            closeOnOverlayClick={true}
            closeOnEscape={true}
        >
            <ModalHeader
                title="New Note"
                description="Share a note, tip, or warning for future wanderers."
                onClose={onClose}
                action={
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#C85A32]/10">
                        <Sparkles size={18} className="text-[#C85A32]" />
                    </div>
                }
            />

            <ModalBody>
                <form id="promise-form" className="mt-6 space-y-3" onSubmit={onSubmit}>
                    <div>
                        <label htmlFor="promise-title" className="block mb-1.5 text-sm font-medium text-[#2E241B]">
                            Title
                        </label>
                        <input
                            id="promise-title"
                            value={draft.title}
                            onChange={(e) => onDraftChange("title", e.target.value)}
                            className="w-full rounded-xl border border-[#3E2723]/[0.08] bg-white/60 px-4 py-3 text-sm text-[#2E241B] outline-none placeholder:text-[#3E2723]/35 focus:border-[#C85A32]/30 focus:ring-1 focus:ring-[#C85A32]/20 transition"
                            placeholder="Give your note a title"
                            required
                            aria-required="true"
                        />
                    </div>

                    <div>
                        <label htmlFor="promise-location" className="block mb-1.5 text-sm font-medium text-[#2E241B]">
                            Location
                        </label>
                        <input
                            id="promise-location"
                            value={draft.location}
                            onChange={(e) => onDraftChange("location", e.target.value)}
                            className="w-full rounded-xl border border-[#3E2723]/[0.08] bg-white/60 px-4 py-3 text-sm text-[#2E241B] outline-none placeholder:text-[#3E2723]/35 focus:border-[#C85A32]/30 focus:ring-1 focus:ring-[#C85A32]/20 transition"
                            placeholder="Location (e.g., Spiti Valley, Himachal)"
                            required
                            aria-required="true"
                            aria-describedby={geocodeError ? "geocode-error" : undefined}
                        />
                        {geocodeError && (
                            <p id="geocode-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-[#C85A32]" role="alert">
                                <AlertCircle size={12} />
                                {geocodeError}
                            </p>
                        )}
                    </div>

                    <fieldset className="space-y-2">
                        <legend className="block mb-1.5 text-sm font-medium text-[#2E241B]">Category</legend>
                        <div className="flex gap-2" role="radiogroup" aria-label="Select note category">
                            {FILTER_OPTIONS.slice(1).map((cat) => (
                                <button
                                    key={cat.value}
                                    type="button"
                                    onClick={() => onDraftChange("category", cat.value as "tip" | "warning" | "note")}
                                    className={cn(
                                        "flex-1 rounded-xl border px-3 py-2.5 text-xs font-medium uppercase tracking-[0.15em] transition",
                                        draft.category === cat.value
                                            ? `${cat.bg} border-current text-[#2E241B] shadow-sm`
                                            : "border-[#3E2723]/[0.06] bg-white/40 text-[#3E2723]/50 hover:bg-white/60",
                                    )}
                                    role="radio"
                                    aria-checked={draft.category === cat.value}
                                >
                                    {cat.label}
                                </button>
                            ))}
                        </div>
                    </fieldset>

                    <div>
                        <label htmlFor="promise-description" className="block mb-1.5 text-sm font-medium text-[#2E241B]">
                            Description
                        </label>
                        <textarea
                            id="promise-description"
                            value={draft.description}
                            onChange={(e) => onDraftChange("description", e.target.value)}
                            className="min-h-24 w-full rounded-xl border border-[#3E2723]/[0.08] bg-white/60 px-4 py-3 text-sm text-[#2E241B] outline-none placeholder:text-[#3E2723]/35 focus:border-[#C85A32]/30 focus:ring-1 focus:ring-[#C85A32]/20 transition"
                            placeholder="Share a detail for the next wanderer…"
                            required
                            aria-required="true"
                        />
                    </div>

                    {submitError ? (
                        <p className="flex items-center gap-1.5 text-xs text-[#C85A32]" role="alert">
                            <AlertCircle size={12} />
                            {submitError}
                        </p>
                    ) : null}
                </form>
            </ModalBody>

            <ModalFooter>
                <button
                    type="submit"
                    form="promise-form"
                    disabled={isSubmitting}
                    className={cn(
                        "w-full rounded-xl px-5 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#F4F1EA] shadow-[0_4px_16px_rgba(200,90,50,0.25)] transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60",
                        isSubmitting ? "bg-[#3E2723]" : "bg-[#C85A32] hover:brightness-110 hover:shadow-[0_6px_24px_rgba(200,90,50,0.35)]",
                    )}
                >
                    {isSubmitting ? "Finding location…" : "Pin This Note"}
                </button>
            </ModalFooter>
        </AccessibleModal>
    );
}