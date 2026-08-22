import { Footer, MobileNav, MobileNavProvider, PageWrapper, TopbarClient } from "@/src/components/layout";
import { ReducedMotionProvider } from "@/src/hooks";

const links = [
    { href: "/", label: "Home" },
    { href: "/experiences", label: "Experiences" },
    { href: "/promise", label: "Promise" },
    { href: "/explore", label: "Explore" },
    { href: "/profile", label: "Connect" },
];

export function SiteShell({ children, fullBleed = false }: { children: React.ReactNode; fullBleed?: boolean }) {
    return (
        <ReducedMotionProvider>
            <MobileNavProvider>
                <div className="relative min-h-screen bg-[radial-gradient(ellipse_at_top_left,_rgba(255,248,231,0.7),_transparent_40%),linear-gradient(180deg,_#f7efe4_0%,_#efe0c7_100%)] text-[#2E241B]">
                    <div className="noise-overlay" />
                    <TopbarClient links={links} />
                    <MobileNav links={links} />

                    <main className="relative z-10">
                        {fullBleed ? children : <PageWrapper>{children}</PageWrapper>}
                    </main>

                    <Footer />
                </div>
            </MobileNavProvider>
        </ReducedMotionProvider>
    );
}