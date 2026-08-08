"use client";

import { useState } from "react";
import { Footer, MobileNav, PageWrapper, Topbar } from "@/src/components/layout";

const links = [
    { href: "/", label: "Home" },
    { href: "/experiences", label: "Experiences" },
    { href: "/promise", label: "Promise" },
    { href: "/explore", label: "Explore" },
    { href: "/profile", label: "Connect" },
];

export function SiteShell({ children, fullBleed = false }: { children: React.ReactNode; fullBleed?: boolean }) {
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="relative min-h-screen bg-[radial-gradient(ellipse_at_top_left,_rgba(255,248,231,0.7),_transparent_40%),linear-gradient(180deg,_#f7efe4_0%,_#efe0c7_100%)] text-[#2E241B]">
            <div className="noise-overlay" />
            <Topbar links={links} onMenuOpen={() => setMobileOpen(true)} />
            <MobileNav isOpen={mobileOpen} onClose={() => setMobileOpen(false)} links={links} />

            <main className="relative z-10">
                {fullBleed ? children : <PageWrapper>{children}</PageWrapper>}
            </main>

            <Footer />
        </div>
    );
}
