"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/src/lib/utils";
import { useClientMounted } from "@/src/hooks/useClientMounted";

interface AccessibleModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    children: React.ReactNode;
    className?: string;
    overlayClassName?: string;
    size?: "sm" | "md" | "lg" | "xl" | "full";
    closeOnOverlayClick?: boolean;
    closeOnEscape?: boolean;
}

const sizeClasses = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-xl",
    xl: "max-w-2xl",
    full: "max-w-4xl",
};

export function AccessibleModal({
    isOpen,
    onClose,
    title,
    description,
    children,
    className,
    overlayClassName,
    size = "lg",
    closeOnOverlayClick = true,
    closeOnEscape = true,
}: AccessibleModalProps) {
    const modalRef = useRef<HTMLDivElement>(null);
    const previousActiveElement = useRef<HTMLElement | null>(null);
    const mounted = useClientMounted();

    // Focus management
    useEffect(() => {
        if (!isOpen) return;

        previousActiveElement.current = document.activeElement as HTMLElement;
        document.body.style.overflow = "hidden";

        const timer = setTimeout(() => {
            modalRef.current?.focus();
        }, 100);

        return () => {
            clearTimeout(timer);
            document.body.style.overflow = "";
            previousActiveElement.current?.focus();
        };
    }, [isOpen]);

    // Escape key handling
    useEffect(() => {
        if (!isOpen || !closeOnEscape) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.preventDefault();
                onClose();
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, closeOnEscape, onClose]);

    // Focus trap
    useEffect(() => {
        if (!isOpen) return;

        const handleTabKey = (e: KeyboardEvent) => {
            if (e.key !== "Tab" || !modalRef.current) return;

            const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
            );

            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];

            if (e.shiftKey && document.activeElement === firstElement) {
                e.preventDefault();
                lastElement?.focus();
            } else if (!e.shiftKey && document.activeElement === lastElement) {
                e.preventDefault();
                firstElement?.focus();
            }
        };

        document.addEventListener("keydown", handleTabKey);
        return () => document.removeEventListener("keydown", handleTabKey);
    }, [isOpen]);

    if (!mounted) return null;

    return createPortal(
        <AnimatePresence>
            {isOpen ? (
                <motion.div
                    key="accessible-modal-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className={cn("fixed inset-0 z-50 flex items-center justify-center p-4", overlayClassName)}
                    onClick={closeOnOverlayClick ? onClose : undefined}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby={title ? "modal-title" : undefined}
                    aria-describedby={description ? "modal-description" : undefined}
                >
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-[#1A261B]/70 backdrop-blur-sm"
                        aria-hidden="true"
                    />

                    <motion.div
                        ref={modalRef}
                        initial={{ y: 24, scale: 0.97, opacity: 0 }}
                        animate={{ y: 0, scale: 1, opacity: 1 }}
                        exit={{ y: 24, scale: 0.97, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 28 }}
                        className={cn(
                            "relative w-full overflow-hidden rounded-[2rem] border border-[#3E2723]/[0.08] bg-[#F4F1EA] shadow-[0_32px_100px_rgba(30,20,10,0.25)]",
                            sizeClasses[size],
                            className,
                        )}
                        onClick={(e) => e.stopPropagation()}
                        tabIndex={-1}
                    >
                        <div className="noise-overlay rounded-[2rem]" aria-hidden="true" />

                        {children}
                    </motion.div>
                </motion.div>
            ) : null}
        </AnimatePresence>,
        document.body,
    );
}

interface ModalHeaderProps {
    title: string;
    description?: string;
    onClose: () => void;
    action?: React.ReactNode;
    children?: React.ReactNode;
}

export function ModalHeader({ title, description, onClose, action, children }: ModalHeaderProps) {
    return (
        <div className="relative z-10 p-7 sm:p-8">
            <button
                onClick={onClose}
                className="absolute right-4 top-4 z-20 rounded-full bg-white/70 p-2 text-[#3E2723] transition hover:bg-white hover:text-[#C85A32]"
                aria-label="Close"
            >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
            </button>

            {action && (
                <div className="absolute right-4 top-4 z-20" style={{ marginRight: "44px" }}>
                    {action}
                </div>
            )}

            <div>
                {children}
                <h2 id="modal-title" className="font-serif text-xl font-semibold text-[#2E241B] sm:text-2xl">
                    {title}
                </h2>
                {description && (
                    <p id="modal-description" className="mt-1 text-sm text-[#3E2723]/60">
                        {description}
                    </p>
                )}
            </div>
        </div>
    );
}

interface ModalBodyProps {
    children: React.ReactNode;
    className?: string;
}

export function ModalBody({ children, className }: ModalBodyProps) {
    return (
        <div className={cn("relative z-10 px-7 sm:px-8 pb-7 sm:pb-8", className)}>
            {children}
        </div>
    );
}

interface ModalFooterProps {
    children: React.ReactNode;
    className?: string;
}

export function ModalFooter({ children, className }: ModalFooterProps) {
    return (
        <div className={cn("relative z-10 p-6 sm:p-8 border-t border-[#3E2723]/[0.08]", className)}>
            {children}
        </div>
    );
}