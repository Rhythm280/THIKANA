import Link from "next/link";
import { SiteShell } from "@/src/components/site-shell";

export default function AboutPage() {
    return (
        <SiteShell>
            <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-24 text-[#2E241B] sm:px-8 lg:px-12">
                <div className="relative overflow-hidden rounded-[2rem] border border-[#3E2723]/[0.08] bg-white/70 p-8 shadow-[0_24px_80px_rgba(30,20,10,0.08)] backdrop-blur-md sm:p-12">
                    <div className="noise-overlay rounded-[2rem]" />
                    <div className="relative z-10">
                        <p className="font-mono text-xs uppercase tracking-[0.35em] text-[#C85A32]">About THIKANA</p>
                        <h1 className="mt-4 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">A calmer way to discover the road.</h1>
                        <p className="mt-6 max-w-3xl text-lg leading-8 text-[#2E241B]/75">
                            THIKANA is a travel companion shaped around slow discovery, local memory, and thoughtful recommendations.
                            We bring together stays, stories, and notes so every journey feels rooted in place rather than rushed.
                        </p>
                        <div className="mt-10 grid gap-6 md:grid-cols-2">
                            <div className="rounded-[1.5rem] border border-[#3E2723]/[0.08] bg-[#F4F1EA] p-6">
                                <h2 className="font-serif text-xl font-semibold">What we stand for</h2>
                                <p className="mt-3 text-sm leading-7 text-[#2E241B]/65">
                                    We believe travel should feel generous, grounded, and quietly adventurous.
                                </p>
                            </div>
                            <div className="rounded-[1.5rem] border border-[#3E2723]/[0.08] bg-[#F4F1EA] p-6">
                                <h2 className="font-serif text-xl font-semibold">How we help</h2>
                                <p className="mt-3 text-sm leading-7 text-[#2E241B]/65">
                                    From local guidance to thoughtful stays, we make it easier to move through a place with care.
                                </p>
                            </div>
                        </div>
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
