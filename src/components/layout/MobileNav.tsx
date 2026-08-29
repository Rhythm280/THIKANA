"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { cn } from "@/src/lib/utils";
import { useMobileNav } from "@/src/components/layout/MobileNavContext";

export interface MobileNavProps {
    links?: Array<{ href: string; label: string }>;
    className?: string;
}

export function MobileNav({ links, className }: MobileNavProps) {
    const { isOpen, close } = useMobileNav();

    const defaultLinks = [
        { href: "/", label: "Home" },
        { href: "/experiences", label: "Experiences" },
        { href: "/promise", label: "Promise" },
        { href: "/explore", label: "Explore" },
        { href: "/profile", label: "Connect" },
    ];

    const navLinks = links ?? defaultLinks;

    return (
        <AnimatePresence>
            {isOpen ? (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className={cn("fixed inset-0 z-50 bg-[#2E241B]/70 backdrop-blur-sm md:hidden", className)}
                    onClick={close}
                >
                    <motion.aside
                        initial={{ x: "-100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "-100%" }}
                        transition={{ type: "spring", stiffness: 180, damping: 24 }}
                        className="flex h-full w-72 max-w-[82vw] flex-col justify-between bg-[#F4F1EA] p-6 shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div>
                            <div className="mb-8 flex items-center justify-between">
                                <span className="text-lg font-semibold uppercase tracking-[0.3em] text-[#2C3E2D]">Menu</span>
                                <button type="button" onClick={close} className="rounded-full border border-[#2C3E2D]/15 p-2 text-[#2C3E2D]">
                                    <X size={16} />
                                </button>
                            </div>

                            <nav className="flex flex-col gap-2">
                                {navLinks.map((link) => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        onClick={close}
                                        className="flex items-center justify-between rounded-2xl border border-[#2C3E2D]/10 bg-white/70 px-4 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#1A261B]"
                                    >
                                        {link.label}
                                        <ArrowRight size={14} className="text-[#C85A32]" />
                                    </Link>
                                ))}
                                <Link
                                    href="/login"
                                    onClick={close}
                                    className="flex items-center justify-between rounded-2xl border border-[#2C3E2D]/10 bg-white/70 px-4 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#1A261B]"
                                >
                                    Log in
                                    <ArrowRight size={14} className="text-[#C85A32]" />
                                </Link>
                                <Link
                                    href="/register"
                                    onClick={close}
                                    className="flex items-center justify-between rounded-2xl border border-[#C85A32]/20 bg-[#C85A32]/10 px-4 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#C85A32]"
                                >
                                    Join THIKANA
                                    <ArrowRight size={14} className="text-[#C85A32]" />
                                </Link>
                            </nav>
                        </div>

                        <div className="rounded-[1.2rem] border border-[#2C3E2D]/10 bg-[#1A261B] p-4 text-sm text-[#F4F1EA]">
                            Keep wandering. Leave no trace.
                        </div>
                    </motion.aside>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
}