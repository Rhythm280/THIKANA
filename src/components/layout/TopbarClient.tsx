"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/src/lib/utils";
import { AccountMenu } from "@/src/components/layout/AccountMenu";
import { useMobileNav } from "@/src/components/layout/MobileNavContext";
import { isNavLinkActive, type NavAuthState, type NavLink } from "@/src/components/layout/navConfig";
import {
    NavigationMenu,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    navigationMenuTriggerStyle,
} from "@/src/components/ui/navigation-menu";

export interface TopbarClientProps {
    className?: string;
    links: NavLink[];
    navState: NavAuthState;
    brandLabel?: string;
}

export function TopbarClient({ className, links, navState, brandLabel = "THIKANA" }: TopbarClientProps) {
    const pathname = usePathname();
    const { open } = useMobileNav();
    const showAuthActions = !navState.isAuthenticated;

    return (
        <header
            className={cn(
                "sticky top-0 z-50 border-b border-[#3E2723]/[0.08] bg-[#F4F1EA]/85 shadow-[0_4px_24px_rgba(62,39,35,0.06)] backdrop-blur-xl",
                className,
            )}
        >
            <div className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-[#C85A32]/20 to-transparent" />

            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                <Link href="/" className="font-serif text-lg font-semibold tracking-[0.35em] text-[#3E2723]">
                    {brandLabel}
                </Link>

                <NavigationMenu className="hidden md:flex">
                    <NavigationMenuList>
                        {links.map((link) => {
                            const isActive = isNavLinkActive(pathname, link);
                            return (
                                <NavigationMenuItem key={`${link.href}-${link.label}`}>
                                    <NavigationMenuLink
                                        href={link.href}
                                        className={cn(
                                            navigationMenuTriggerStyle(),
                                            "rounded-full text-[#3E2723]/75 transition-all duration-200 hover:bg-[#C85A32]/[0.08] hover:text-[#C85A32]",
                                            isActive && "bg-[#C85A32]/[0.08] font-medium text-[#C85A32]",
                                        )}
                                    >
                                        {link.label}
                                    </NavigationMenuLink>
                                </NavigationMenuItem>
                            );
                        })}
                    </NavigationMenuList>
                </NavigationMenu>

                <div className="flex items-center gap-2 sm:gap-3">
                    {showAuthActions ? (
                        <>
                            <Link
                                href="/login"
                                className="hidden rounded-full border border-[#3E2723]/[0.08] bg-white/50 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#3E2723]/75 backdrop-blur-sm transition hover:border-[#C85A32]/25 hover:text-[#C85A32] sm:inline-flex sm:min-h-[2.75rem] sm:items-center"
                            >
                                Log in
                            </Link>
                            <Link
                                href="/register"
                                className="hidden rounded-full border border-[#C85A32]/20 bg-[#C85A32]/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C85A32] backdrop-blur-sm transition hover:bg-[#C85A32]/15 md:inline-flex md:min-h-[2.75rem] md:items-center"
                            >
                                Join
                            </Link>
                        </>
                    ) : (
                        <AccountMenu displayName={navState.displayName} className="hidden md:block" />
                    )}
                    <button
                        type="button"
                        onClick={open}
                        className="rounded-full border border-[#3E2723]/[0.08] bg-white/50 p-2 text-[#3E2723] backdrop-blur-sm transition hover:bg-white/70 md:hidden"
                        aria-label="Open mobile navigation"
                    >
                        <Menu size={18} />
                    </button>
                </div>
            </div>
        </header>
    );
}
