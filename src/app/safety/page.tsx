import Link from "next/link";
import { SiteShell } from "@/src/components/site-shell";

export default function SafetyPage() {
    return (
        <SiteShell>
            <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-24 text-[#2E241B] sm:px-8 lg:px-12">
                <div className="relative overflow-hidden rounded-[2rem] border border-[#3E2723]/[0.08] bg-white/70 p-8 shadow-[0_24px_80px_rgba(30,20,10,0.08)] backdrop-blur-md sm:p-12">
                    <div className="noise-overlay rounded-[2rem]" />
                    <div className="relative z-10">
                        <p className="font-mono text-xs uppercase tracking-[0.35em] text-[#C85A32]">Safety</p>
                        <h1 className="mt-4 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">Travel with clarity and care.</h1>
                        <p className="mt-6 max-w-3xl text-lg leading-8 text-[#2E241B]/75">
                            Our notes and recommendations are meant to help you prepare, but every route and stay should also be checked against current local guidance.
                        </p>
                        <ul className="mt-8 space-y-4 text-sm leading-7 text-[#2E241B]/65">
                            <li>• Review weather, road, and seasonal conditions before setting out.</li>
                            <li>• Keep essential contacts, medicines, and backup plans close at hand.</li>
                            <li>• Share your itinerary with someone you trust when traveling remotely.</li>
                        </ul>
                        <div className="mt-8">
                            <Link href="/" className="text-sm font-semibold uppercase tracking-[0.25em] text-[#C85A32] transition hover:text-[#3E2723]">
                                Back home
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
        </SiteShell>
    );
}
