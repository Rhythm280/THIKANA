"use client";

import { RefreshCw, MapPin, AlertTriangle } from "lucide-react";
import { cn } from "@/src/lib/utils";

interface MapFallbackProps {
    variant?: "loading" | "error" | "empty";
    message?: string;
    onRetry?: () => void;
}

export function MapFallback({ variant = "loading", message, onRetry }: MapFallbackProps) {
    const variants = {
        loading: {
            icon: MapPin,
            title: "Loading map…",
            description: "Fetching the latest promises from the road.",
            showRetry: false,
        },
        error: {
            icon: AlertTriangle,
            title: "Couldn't load the map",
            description: message ?? "The map tiles failed to load. Your promises are still safe.",
            showRetry: true,
        },
        empty: {
            icon: MapPin,
            title: "No promises here yet",
            description: "Be the first to leave a note for future wanderers.",
            showRetry: false,
        },
    };

    const { icon: Icon, title, description, showRetry } = variants[variant];

    return (
        <div className={cn("flex h-full w-full flex-col items-center justify-center gap-4 bg-[#e8ddd0] p-6 text-center", variant === "error" && "bg-[#FDEEE5]")}>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4F1EA] text-[#C85A32]">
                <Icon size={24} />
            </div>
            <div>
                <h3 className="font-serif text-lg font-semibold text-[#2E241B]">{title}</h3>
                <p className="mt-1 text-sm text-[#3E2723]/60">{description}</p>
            </div>
            {showRetry && onRetry && (
                <button
                    onClick={onRetry}
                    className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#C85A32] px-4 py-2 text-sm font-medium uppercase tracking-[0.15em] text-[#F4F1EA] transition hover:brightness-110"
                >
                    <RefreshCw size={16} />
                    Try again
                </button>
            )}
        </div>
    );
}