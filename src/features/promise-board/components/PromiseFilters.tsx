"use client";

import { FILTER_OPTIONS, type Filter } from "@/src/features/promise-board/types";
import { cn } from "@/src/lib/utils";
import styles from "./PromiseFilters.module.css";

interface PromiseFiltersProps {
    filter: Filter;
    onFilterChange: (filter: Filter) => void;
}

export function PromiseFilters({ filter, onFilterChange }: PromiseFiltersProps) {
    return (
        <div className={styles.filtersGroup} role="group" aria-label="Filter promises by category">
            {FILTER_OPTIONS.map((option) => (
                <button
                    key={option.value}
                    onClick={() => onFilterChange(option.value)}
                    className={cn(
                        styles.filterButton,
                        filter === option.value ? styles.filterButtonActive : styles.filterButtonInactive
                    )}
                    aria-pressed={filter === option.value}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}