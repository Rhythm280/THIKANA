"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/src/lib/utils";
import {
    NavigationMenu,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    navigationMenuTriggerStyle,
} from "@/src/components/ui/navigation-menu";
import styles from "./Topbar.module.css";

export interface TopbarProps {
    className?: string;
    links?: Array<{ href: string; label: string }>;
    brandLabel?: string;
    onMenuOpen?: () => void;
}

const defaultLinks = [
    { href: "/", label: "Home" },
    { href: "/experiences", label: "Experiences" },
    { href: "/promise", label: "Promise Board" },
    { href: "/explore", label: "Explore" },
    { href: "/profile", label: "Connect" },
];

export function Topbar({ className, links = defaultLinks, brandLabel = "THIKANA", onMenuOpen }: TopbarProps) {
    const pathname = usePathname();

    return (
        <header className={cn(styles.topbar, className)}>
            <div className={styles.accentLine} />

            <div className={styles.container}>
                <Link href="/" className={styles.brand}>
                    {brandLabel}
                </Link>

                <NavigationMenu className={styles.desktopNav}>
                    <NavigationMenuList>
                        {links.map((link) => {
                            const isActive = pathname === link.href;
                            return (
                                <NavigationMenuItem key={link.href}>
                                    <NavigationMenuLink
                                        href={link.href}
                                        className={cn(
                                            navigationMenuTriggerStyle(),
                                            styles.navLink,
                                            isActive && styles.navLinkActive,
                                        )}
                                    >
                                        {link.label}
                                    </NavigationMenuLink>
                                </NavigationMenuItem>
                            );
                        })}
                    </NavigationMenuList>
                </NavigationMenu>

                <div className="flex items-center gap-3">
                    <div className="hidden rounded-full border border-[#3E2723]/[0.08] bg-white/50 px-3 py-1 text-xs uppercase tracking-[0.25em] text-[#3E2723]/60 backdrop-blur-sm sm:block">
                        Wanderer
                    </div>
                    <button
                        type="button"
                        onClick={onMenuOpen}
                        className={styles.mobileMenuBtn}
                        aria-label="Open mobile navigation"
                    >
                        <Menu size={18} />
                    </button>
                </div>
            </div>
        </header>
    );
}
