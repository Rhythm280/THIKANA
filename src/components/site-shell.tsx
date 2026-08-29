import { Footer, MobileNav, MobileNavProvider, PageWrapper, TopbarClient } from "@/src/components/layout";
import { buildPrimaryNavLinks, resolveNavAuthState } from "@/src/components/layout/navConfig";
import { getAuthContext } from "@/src/features/auth/server/getAuthContext";
import { ReducedMotionProvider } from "@/src/hooks";

export async function SiteShell({ children, fullBleed = false }: { children: React.ReactNode; fullBleed?: boolean }) {
    const auth = await getAuthContext();
    const navState = resolveNavAuthState(auth);
    const primaryLinks = buildPrimaryNavLinks(navState);

    return (
        <ReducedMotionProvider>
            <MobileNavProvider>
                <div className="relative min-h-screen bg-[radial-gradient(ellipse_at_top_left,_rgba(255,248,231,0.7),_transparent_40%),linear-gradient(180deg,_#f7efe4_0%,_#efe0c7_100%)] text-[#2E241B]">
                    <div className="noise-overlay" />
                    <TopbarClient links={primaryLinks} navState={navState} />
                    <MobileNav links={primaryLinks} navState={navState} />

                    <main className="relative z-10">
                        {fullBleed ? children : <PageWrapper>{children}</PageWrapper>}
                    </main>

                    <Footer />
                </div>
            </MobileNavProvider>
        </ReducedMotionProvider>
    );
}
