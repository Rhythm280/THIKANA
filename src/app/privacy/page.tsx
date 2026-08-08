import Link from "next/link";
import { SiteShell } from "@/src/components/site-shell";

export default function PrivacyPage() {
    return (
        <SiteShell>
            <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-24 text-[#2E241B] sm:px-8 lg:px-12">
                <div className="relative overflow-hidden rounded-[2rem] border border-[#3E2723]/[0.08] bg-white/70 p-8 shadow-[0_24px_80px_rgba(30,20,10,0.08)] backdrop-blur-md sm:p-12">
                    <div className="noise-overlay rounded-[2rem]" />
                    <div className="relative z-10">
                        <p className="font-mono text-xs uppercase tracking-[0.35em] text-[#C85A32]">Privacy</p>
                        <h1 className="mt-4 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">Your information stays with your journey.</h1>
                        <p className="mt-6 max-w-3xl text-lg leading-8 text-[#2E241B]/75">
                            The experience is designed to be warm and useful without being intrusive. We keep the focus on travel notes and thoughtful discovery.
                        </p>
                        <ul className="mt-8 space-y-4 text-sm leading-7 text-[#2E241B]/65">
                            <li>• We only collect what is needed to make the experience useful.</li>
                            <li>• Personal data is handled with care and respect.</li>
                            <li>• You can always choose what to share and what to keep private.</li>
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
