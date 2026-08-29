import { ArrowRight, Compass, Globe, MapPinned, Mountain, Quote, Sparkles, Users } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { SiteShell } from "@/src/components/site-shell";
import { experienceService, userService } from "@/src/lib/services";
import { HeroClient } from "@/src/app/components/HeroClient";

/* ── stat counter ──────────────────────────────────────────────── */

const stats = [
    { label: "Travelers", value: "2,400+", icon: Users },
    { label: "Regions", value: "140+", icon: Globe },
    { label: "Stories Told", value: "8,500+", icon: Quote },
    { label: "Paths Crossed", value: "32k+", icon: Mountain },
];

/* ── features ──────────────────────────────────────────────────── */

const features = [
    {
        icon: Compass,
        title: "Chronicles of the Unseen",
        description:
            "Document your journeys with magazine-quality layouts designed to let your photography breathe. Leave the tourist traps behind.",
        accent: "bg-[#C85A32]",
        href: "/experiences",
    },
    {
        icon: MapPinned,
        title: "Geofenced Digital Cafes",
        description:
            "Enter a region and unlock real-time conversations with nearby travelers, local hosts, and the hidden gems they keep recommending.",
        accent: "bg-[#2C3E2D]",
        href: "/explore",
    },
    {
        icon: Sparkles,
        title: "The Promise Board",
        description:
            "Map-based pins let travelers leave tips, warnings, or memories for future wanderers — a living archive of road stories.",
        accent: "bg-[#FFB300]",
        href: "/promise",
    },
];

/* ── testimonials ──────────────────────────────────────────────── */

const testimonials = [
    {
        quote: "A quiet road, a perfect chai, and a host who leaves directions in the margins.",
        author: "Asha V.",
        location: "Spiti Valley",
    },
    {
        quote: "The rooftop coffee here opens onto the old mandi. Worth it.",
        author: "Dev K.",
        location: "Pushkar, Rajasthan",
    },
    {
        quote: "We traded stories by the river until the stars became too bright to ignore.",
        author: "Mira S.",
        location: "Tso Moriri",
    },
];

/* ── page ──────────────────────────────────────────────────────── */

async function getFeaturedChronicle() {
    return experienceService.getFeaturedExperience();
}

async function getCurrentUser() {
    return userService.getCurrentUserProfile();
}

export default async function Home() {
    const featuredChronicle = await experienceService.getFeaturedExperience();
    const fallbackUser = await userService.getCurrentUserProfile();
    const author = featuredChronicle?.author ?? fallbackUser;
    const chronicle = featuredChronicle;
    return (
        <SiteShell fullBleed>
            <HeroClient />

            {/* ───── PHILOSOPHY ───── */}
            <section className="relative overflow-hidden bg-[#F4F1EA]">
                {/* subtle ambient circle */}
                <div className="absolute -right-40 -top-40 h-96 w-96 rounded-full bg-[#C85A32]/[0.04] blur-3xl" />
                <div className="absolute -left-40 bottom-0 h-80 w-80 rounded-full bg-[#2C6E49]/[0.04] blur-3xl" />

                <div className="mx-auto max-w-4xl px-4 py-28 text-center sm:px-6 sm:py-36 lg:px-8 lg:py-40">
                    <div className="mx-auto mb-8 flex h-12 w-12 items-center justify-center rounded-full bg-[#C85A32]/10">
                        <Compass className="h-5 w-5 text-[#C85A32]" />
                    </div>
                    <p className="text-xs font-medium uppercase tracking-[0.45em] text-[#C85A32]">
                        The Philosophy
                    </p>
                    <h2 className="mt-7 font-serif text-3xl font-normal leading-[1.3] text-[#2E241B] sm:text-4xl lg:text-[2.75rem]">
                        Not all who wander are lost. Some are just looking for a quiet cafe at the edge of the world.
                    </h2>
                    <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-[#2E241B]/75">
                        Thikana is a digital sanctuary for independent travelers to document their journeys, leave notes for those who follow, and cross paths with like-minded souls.
                    </p>
                </div>
            </section>

            {/* ───── STATS RIBBON ───── */}
            <section className="border-y border-[#3E2723]/[0.08] bg-[#3E2723]">
                <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px sm:grid-cols-4">
                    {stats.map((stat, i) => (
                        <div key={stat.label} className="flex flex-col items-center gap-2 px-4 py-10 text-center sm:py-12">
                            <stat.icon className="mb-2 h-5 w-5 text-[#C85A32]" />
                            <span className="text-3xl font-semibold tracking-tight text-[#F4F1EA] sm:text-4xl">{stat.value}</span>
                            <span className="text-[11px] uppercase tracking-[0.3em] text-[#F4F1EA]/50">{stat.label}</span>
                        </div>
                    ))}
                </div>
            </section>

            {/* ───── FEATURES ───── */}
            <section className="bg-[#F4F1EA] py-24 sm:py-32">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-16 max-w-2xl">
                        <p className="text-xs font-medium uppercase tracking-[0.45em] text-[#C85A32]">
                            What Awaits
                        </p>
                        <h2 className="mt-5 font-serif text-4xl leading-tight text-[#2E241B] sm:text-5xl">
                            Tools for the thoughtful traveler.
                        </h2>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-3">
                        {features.map((feature, i) => (
                            <Link key={feature.title} href={feature.href} className="group block h-full">
                                <div className="relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-[#3E2723]/[0.08] bg-white/70 p-7 shadow-[0_16px_60px_rgba(30,20,10,0.05)] backdrop-blur-sm transition-all duration-500 hover:border-[#3E2723]/[0.15] hover:shadow-[0_24px_80px_rgba(30,20,10,0.1)] sm:p-8">
                                    {/* accent bar */}
                                    <div className={`mb-6 h-1 w-10 rounded-full ${feature.accent} opacity-80`} />

                                    <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3E2723] text-[#F4F1EA] transition-transform duration-500 group-hover:scale-105">
                                        <feature.icon className="h-5 w-5" />
                                    </div>

                                    <h3 className="font-serif text-2xl text-[#2E241B] sm:text-[1.65rem]">
                                        {feature.title}
                                    </h3>
                                    <p className="mt-3 flex-1 text-base leading-7 text-[#2E241B]/70">
                                        {feature.description}
                                    </p>

                                    <div className="mt-6 inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.2em] text-[#C85A32] transition-all duration-300 group-hover:gap-3">
                                        Explore
                                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* ───── FEATURED CHRONICLE ───── */}
            <section className="bg-[#3E2723] py-24 sm:py-32">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-14 flex flex-col items-center gap-5 text-center sm:flex-row sm:justify-between sm:text-left">
                        <div>
                            <p className="text-xs font-medium uppercase tracking-[0.45em] text-[#C85A32]">
                                Featured Chronicle
                            </p>
                            <h2 className="mt-4 font-serif text-4xl text-[#F4F1EA] sm:text-5xl">
                                Fresh from the road.
                            </h2>
                        </div>
                        <Link
                            href="/experiences"
                            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-sm uppercase tracking-[0.2em] text-[#F4F1EA]/80 backdrop-blur-sm transition-all duration-300 hover:border-white/20 hover:bg-white/10"
                        >
                            All chronicles
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    <div className="group grid overflow-hidden rounded-[2.5rem] border border-white/[0.06] bg-[#4A3225] shadow-[0_32px_100px_rgba(0,0,0,0.3)] lg:grid-cols-2">
                        {/* image side */}
                        <div className="relative h-72 overflow-hidden sm:h-80 lg:h-auto lg:min-h-[480px]">
                            <Image
                                src={chronicle?.image || ""}
                                alt={chronicle?.title || ""}
                                fill
                                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                                sizes="(max-width: 1024px) 100vw, 50vw"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#3E2723]/60 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#4A3225]/80" />
                            <div className="absolute left-5 top-5 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[10px] uppercase tracking-[0.3em] text-white backdrop-blur-sm">
                                {chronicle?.location}
                            </div>
                        </div>

                        {/* content side */}
                        <div className="flex flex-col justify-center p-8 sm:p-10 lg:p-14">
                            <div className="mb-5 flex flex-wrap gap-2">
                                {chronicle?.tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] uppercase tracking-[0.25em] text-[#F4F1EA]/70"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>

                            <h3 className="font-serif text-3xl leading-tight text-[#F4F1EA] sm:text-4xl">
                                {chronicle?.title}
                            </h3>
                            <p className="mt-5 text-base leading-8 text-[#F4F1EA]/60">
                                {chronicle?.excerpt}
                            </p>

                            <div className="mt-6 flex items-center gap-4 border-t border-white/[0.06] pt-6 text-sm text-[#F4F1EA]/50">
                                <div className="flex items-center gap-2">
                                    <Image
                                        src={author.avatar || "/images/default-avatar.png"}
                                        alt={author.name}
                                        width={32}
                                        height={32}
                                        className="rounded-full object-cover"
                                        style={{ width: 32, height: 32 }}
                                    />
                                    <span className="text-[#F4F1EA]/80">{author.name}</span>
                                </div>
                                <span>·</span>
                                <span>{chronicle?.readTime}</span>
                            </div>

                            <Link
                                href="/experiences"
                                className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-[#C85A32] px-6 py-3 text-sm font-medium uppercase tracking-[0.22em] text-[#F4F1EA] shadow-[0_8px_30px_rgba(200,90,50,0.25)] transition-all duration-300 hover:shadow-[0_12px_44px_rgba(200,90,50,0.4)] hover:brightness-110"
                            >
                                Read Chronicle
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* ───── DIGITAL CAFE PREVIEW ───── */}
            <section className="bg-[#F4F1EA] py-24 sm:py-32">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
                        <div>
                            <p className="text-xs font-medium uppercase tracking-[0.45em] text-[#C85A32]">
                                Live Signals
                            </p>
                            <h2 className="mt-5 font-serif text-4xl leading-tight text-[#2E241B] sm:text-5xl">
                                Whispers from nearby travelers.
                            </h2>
                            <p className="mt-5 max-w-lg text-lg leading-8 text-[#2E241B]/75">
                                Unlock real-time signals and local tips the moment you enter a region.
                                Every note is a gift from someone who walked the road before you.
                            </p>

                            <div className="mt-8 flex items-center gap-4">
                                <Link
                                    href="/explore"
                                    className="group inline-flex items-center gap-2 rounded-full bg-[#3E2723] px-6 py-3 text-sm font-medium uppercase tracking-[0.22em] text-[#F4F1EA] transition-all duration-300 hover:bg-[#5D4037]"
                                >
                                    Open Map
                                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                                </Link>
                            </div>
                        </div>

                        <div className="rounded-[2rem] border border-[#3E2723]/[0.08] bg-[#3E2723] p-5 shadow-[0_24px_80px_rgba(30,20,10,0.15)] sm:p-6">
                            {/* header */}
                            <div className="mb-4 flex items-center justify-between rounded-2xl border border-white/[0.06] bg-white/[0.03] px-4 py-3">
                                <div className="flex items-center gap-3">
                                    <div className="relative flex h-2.5 w-2.5 items-center justify-center">
                                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                                        <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
                                    </div>
                                    <span className="text-[11px] uppercase tracking-[0.25em] text-[#F4F1EA]/60">Live · 3 nearby</span>
                                </div>
                                <span className="text-[10px] uppercase tracking-[0.2em] text-[#F4F1EA]/40">Pushkar region</span>
                            </div>

                            {/* messages */}
                            <div className="space-y-3">
                                {[
                                    { msg: "The rooftop coffee here opens onto the old mandi. Worth it.", time: "2m ago", avatar: "A" },
                                    { msg: "Two lanes past the bus stand — warm chai, quiet table, no crowds.", time: "8m ago", avatar: "D" },
                                    { msg: "Sunset from the dunes tonight. Meet at the camel camp if you're around.", time: "14m ago", avatar: "M" },
                                ].map((chat, i) => (
                                    <div key={chat.msg} className="flex gap-3 rounded-2xl bg-white/[0.04] p-4 transition-colors duration-300 hover:bg-white/[0.06]">
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#C85A32]/20 text-xs font-semibold text-[#C85A32]">
                                            {chat.avatar}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm leading-relaxed text-[#F4F1EA]/80">{chat.msg}</p>
                                            <p className="mt-1.5 text-[10px] uppercase tracking-[0.2em] text-[#F4F1EA]/30">{chat.time}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* input mock */}
                            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                                <span className="text-sm text-[#F4F1EA]/25">Leave a note for nearby travelers…</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ───── TESTIMONIALS ───── */}
            <section className="border-y border-[#3E2723]/[0.08] bg-[#F4F1EA] py-24 sm:py-32">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-14 text-center">
                        <p className="text-xs font-medium uppercase tracking-[0.45em] text-[#C85A32]">
                            Traveler Notes
                        </p>
                        <h2 className="mt-5 font-serif text-4xl text-[#2E241B] sm:text-5xl">
                            Words left behind.
                        </h2>
                    </div>

                    <div className="grid gap-6 md:grid-cols-3">
                        {testimonials.map((t, i) => (
                            <div key={t.author} className="flex h-full flex-col rounded-[2rem] border border-[#3E2723]/[0.08] bg-white/60 p-7 shadow-[0_12px_50px_rgba(30,20,10,0.04)] backdrop-blur-sm transition-all duration-500 hover:shadow-[0_20px_70px_rgba(30,20,10,0.08)] sm:p-8">
                                <Quote className="mb-5 h-6 w-6 text-[#C85A32]/40" />
                                <p className="flex-1 font-serif text-xl leading-8 text-[#2E241B]">
                                    &ldquo;{t.quote}&rdquo;
                                </p>
                                <div className="mt-6 flex items-center gap-3 border-t border-[#3E2723]/[0.08] pt-5">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3E2723] text-xs font-semibold text-[#F4F1EA]">
                                        {t.author.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-[#2E241B]">{t.author}</p>
                                        <p className="text-xs text-[#2E241B]/50">{t.location}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ───── CTA ───── */}
            <section className="relative overflow-hidden bg-[#3E2723] py-28 sm:py-36">
                {/* ambient glows */}
                <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#C85A32]/[0.06] blur-[100px]" />
                <div className="absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-[#2C6E49]/[0.06] blur-[100px]" />

                <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
                    <p className="text-xs font-medium uppercase tracking-[0.45em] text-[#F4F1EA]/50">
                        Final Call
                    </p>
                    <h2 className="mt-6 font-serif text-4xl leading-tight text-[#F4F1EA] sm:text-5xl lg:text-6xl">
                        Ready to cross paths?
                    </h2>
                    <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-[#F4F1EA]/50">
                        Step through the door, leave a trace, and let the road decide the rest.
                    </p>
                    <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                        <Link
                            href="/experiences"
                            className="group inline-flex items-center gap-3 rounded-full bg-[#C85A32] px-8 py-4 text-sm font-medium uppercase tracking-[0.25em] text-[#F4F1EA] shadow-[0_12px_40px_rgba(200,90,50,0.3)] transition-all duration-300 hover:shadow-[0_18px_56px_rgba(200,90,50,0.45)] hover:brightness-110"
                        >
                            Begin Your Journey
                            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                        </Link>
                        <Link
                            href="/connect"
                            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-8 py-4 text-sm font-medium uppercase tracking-[0.25em] text-[#F4F1EA]/80 transition-all duration-300 hover:border-white/20 hover:bg-white/10"
                        >
                            Your Profile
                        </Link>
                    </div>
                </div>
            </section>
        </SiteShell>
    );
}