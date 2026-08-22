import { Radio, Users } from "lucide-react";

interface CafeHeaderProps {
    cafeName: string;
    location: string;
    travelerCount: number;
    activeRoom: string;
}

export function CafeHeader({ cafeName, location, travelerCount, activeRoom }: CafeHeaderProps) {
    return (
        <div className="flex flex-col gap-3 pb-4 mb-2 border-b border-[#2C3E2D]/10">
            <div className="flex items-center justify-between">
                <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#C85A32]">Local Digital Cafe</p>
                    <h2 className="font-serif text-lg font-semibold text-[#2E241B]">{cafeName}</h2>
                    <p className="text-xs text-[#3E2723]/50">{location}</p>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-[#2C3E2D]/10 bg-white/70 px-3 py-1.5 text-xs text-[#3E2723]">
                    <Radio size={12} />
                    {activeRoom}
                </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
                <Users size={12} className="text-[#C85A32]" aria-hidden="true" />
                <span className="font-medium text-[#2E241B]">{travelerCount} travelers nearby</span>
            </div>
        </div>
    );
}