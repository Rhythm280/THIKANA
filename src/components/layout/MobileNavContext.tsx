"use client";

import { createContext, useContext, useState, ReactNode } from "react";

interface MobileNavContextType {
    isOpen: boolean;
    open: () => void;
    close: () => void;
}

const MobileNavContext = createContext<MobileNavContextType | null>(null);

export function MobileNavProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <MobileNavContext.Provider value={{ isOpen, open: () => setIsOpen(true), close: () => setIsOpen(false) }}>
            {children}
        </MobileNavContext.Provider>
    );
}

export function useMobileNav() {
    const context = useContext(MobileNavContext);
    if (!context) {
        throw new Error("useMobileNav must be used within a MobileNavProvider");
    }
    return context;
}