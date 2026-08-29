"use client";

import { LogOut, Pencil, User } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { logoutAction } from "@/src/features/auth/actions/logout";
import { cn } from "@/src/lib/utils";

interface AccountMenuProps {
    displayName?: string | null;
    className?: string;
    onNavigate?: () => void;
    variant?: "dropdown" | "stack";
}

export function AccountMenu({
    displayName,
    className,
    onNavigate,
    variant = "dropdown",
}: AccountMenuProps) {
    const [open, setOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const menuId = useId();
    const label = displayName?.trim() || "Profile";

    useEffect(() => {
        if (!open || variant !== "dropdown") return;

        function handlePointerDown(event: MouseEvent) {
            if (!menuRef.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setOpen(false);
            }
        }

        document.addEventListener("mousedown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open, variant]);

    function closeMenu() {
        setOpen(false);
        onNavigate?.();
    }

    const menuItems = (
        <>
            <Link
                href="/connect"
                onClick={closeMenu}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#3E2723]/85 transition hover:bg-[#C85A32]/[0.08] hover:text-[#C85A32]"
            >
                <Pencil size={15} aria-hidden="true" />
                Edit profile
            </Link>
            <form action={logoutAction}>
                <button
                    type="submit"
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-[#3E2723]/85 transition hover:bg-[#C85A32]/[0.08] hover:text-[#C85A32]"
                >
                    <LogOut size={15} aria-hidden="true" />
                    Logout
                </button>
            </form>
        </>
    );

    if (variant === "stack") {
        return (
            <div className={cn("flex flex-col gap-2", className)}>
                <p className="px-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#3E2723]/55">
                    Account
                </p>
                <Link
                    href="/connect"
                    onClick={closeMenu}
                    className="flex items-center justify-between rounded-2xl border border-[#2C3E2D]/10 bg-white/70 px-4 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#1A261B]"
                >
                    Edit profile
                </Link>
                <form action={logoutAction}>
                    <button
                        type="submit"
                        className="flex w-full items-center justify-between rounded-2xl border border-[#C85A32]/20 bg-[#C85A32]/10 px-4 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#C85A32]"
                    >
                        Logout
                    </button>
                </form>
            </div>
        );
    }

    return (
        <div ref={menuRef} className={cn("relative", className)}>
            <button
                type="button"
                onClick={() => setOpen((current) => !current)}
                className="inline-flex items-center gap-2 rounded-full border border-[#3E2723]/[0.08] bg-white/50 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#3E2723]/75 backdrop-blur-sm transition hover:border-[#C85A32]/25 hover:text-[#C85A32] sm:min-h-[2.75rem]"
                aria-expanded={open}
                aria-haspopup="menu"
                aria-controls={menuId}
            >
                <User size={14} aria-hidden="true" />
                <span className="max-w-[10rem] truncate">{label}</span>
            </button>

            {open ? (
                <div
                    id={menuId}
                    role="menu"
                    aria-label="Account menu"
                    className="absolute right-0 top-[calc(100%+0.5rem)] z-50 min-w-[11rem] rounded-2xl border border-[#3E2723]/[0.08] bg-[#F4F1EA] p-2 shadow-[0_16px_40px_rgba(62,39,35,0.12)]"
                >
                    {menuItems}
                </div>
            ) : null}
        </div>
    );
}
