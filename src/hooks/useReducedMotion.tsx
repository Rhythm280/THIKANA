"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface ReducedMotionContextType {
    prefersReducedMotion: boolean;
}

const ReducedMotionContext = createContext<ReducedMotionContextType | null>(null);

function getInitialPrefersReducedMotion(): boolean {
    if (typeof window !== "undefined") {
        return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    return false;
}

export function ReducedMotionProvider({ children }: { children: ReactNode }) {
    const [prefersReducedMotion, setPrefersReducedMotion] = useState(getInitialPrefersReducedMotion);

    useEffect(() => {
        const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

        const handler = (event: MediaQueryListEvent) => {
            setPrefersReducedMotion(event.matches);
        };

        mediaQuery.addEventListener("change", handler);
        return () => mediaQuery.removeEventListener("change", handler);
    }, []);

    return (
        <ReducedMotionContext.Provider value={{ prefersReducedMotion }}>
            {children}
        </ReducedMotionContext.Provider>
    );
}

export function useReducedMotion(): boolean {
    const context = useContext(ReducedMotionContext);
    if (!context) {
        return getInitialPrefersReducedMotion();
    }
    return context.prefersReducedMotion;
}