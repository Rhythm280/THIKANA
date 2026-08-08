import { Compass, HeartHandshake, MapPinned } from "lucide-react";
import { cn } from "@/src/lib/utils";

export interface FooterProps {
    className?: string;
    copyrightYear?: number;
}

export function Footer({ className, copyrightYear = new Date().getFullYear() }: FooterProps) {
    return (
        <footer className={cn("relative border-t border-[#3E2723]/[0.08] bg-[#3E2723] text-[#F4F1EA]", className)}>
            <div className="noise-overlay opacity-[0.02]" />
            <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
                <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
                    <div className="max-w-md">
                        <p className="font-serif text-sm tracking-[0.35em] text-[#FFB300]">THIKANA</p>
                        <p className="mt-3 text-lg leading-8 text-[#F4F1EA]/70">
                            A refined space for travelers who want thoughtful stays, local notes, and the kind of calm that feels earned.
                        </p>
                    </div>

                    <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#FFB300]">Explore</p>
                        <ul className="mt-4 space-y-3 text-sm text-[#F4F1EA]/65">
                            <li><a href="/experiences" className="transition hover:text-[#FFB300]">Experiences</a></li>
                            <li><a href="/promise" className="transition hover:text-[#FFB300]">Promise Board</a></li>
                            <li><a href="/explore" className="transition hover:text-[#FFB300]">Explore</a></li>
                        </ul>
                    </div>

                    <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#FFB300]">Traveler Notes</p>
                        <div className="mt-4 space-y-3 text-sm text-[#F4F1EA]/65">
                            <div className="flex items-start gap-2">
                                <Compass size={16} className="mt-0.5 text-[#FFB300]" />
                                <span>Slow travel, thoughtful stays, and meaningful conversation.</span>
                            </div>
                            <div className="flex items-start gap-2">
                                <MapPinned size={16} className="mt-0.5 text-[#FFB300]" />
                                <span>Local recommendations from travelers who have walked the path.</span>
                            </div>
                            <div className="flex items-start gap-2">
                                <HeartHandshake size={16} className="mt-0.5 text-[#FFB300]" />
                                <span>Designed to feel warm, calm, and generous.</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-3 border-t border-[#F4F1EA]/[0.08] pt-6 text-sm text-[#F4F1EA]/40 sm:flex-row sm:items-center sm:justify-between">
                    <p>© {copyrightYear} THIKANA</p>
                    <div className="flex flex-wrap gap-4">
                        <a href="/about" className="transition hover:text-[#FFB300]">About</a>
                        <a href="/safety" className="transition hover:text-[#FFB300]">Safety</a>
                        <a href="/privacy" className="transition hover:text-[#FFB300]">Privacy</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
