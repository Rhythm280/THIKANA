"use client";

import { FILTER_OPTIONS, type Filter } from "@/src/features/promise-board/types";
import { cn } from "@/src/lib/utils";

interface PromiseFiltersProps {
    filter: Filter;
    onFilterChange: (filter: Filter) => void;
}

export function PromiseFilters({ filter, onFilterChange }: PromiseFiltersProps) {
    return (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter promises by category">
            {FILTER_OPTIONS.map((option) => (
                <button
                    key={option.value}
                    onClick={() => onFilterChange(option.value)}
                    className={cn(
                        "rounded-full px-3 py-1.5 text-xs font-medium uppercase tracking-[0.15em] transition-all duration-200",
                        filter === option.value
                            ? "bg-[#3E2723] text-[#F4F1EA] shadow-md"
                            : "bg-white/60 text-[#3E2723] hover:bg-white/80",
                    )}
                    aria-pressed={filter === option.value}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}