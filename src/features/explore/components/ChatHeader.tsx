import { MapPin, ArrowLeft } from "lucide-react";
import Image from "next/image";
import { cn } from "@/src/lib/utils";
import type { ChatTarget, Traveler } from "@/src/features/explore/types";

interface ChatHeaderProps {
    activeChat: ChatTarget;
    travelers: Traveler[];
    cafeName: string;
    isMobile: boolean;
    onBack?: () => void;
}

export function ChatHeader({ activeChat, travelers, cafeName, isMobile, onBack }: ChatHeaderProps) {
    const isGeneral = activeChat.type === "general";
    const traveler = travelers.find((t) => t.id === activeChat.id);

    // Mobile compact header
    if (isMobile && onBack) {
        return (
            <div className="flex items-center justify-between h-14 px-4 border-b border-[#2C3E2D]/10 bg-white/80 backdrop-blur-sm">
                <button onClick={onBack} className="p-3 -ml-2 rounded-xl active:bg-[#F4F1EA] hover:bg-[#F4F1EA] transition-colors active:scale-[0.95]" aria-label="Back to travelers">
                    <ArrowLeft size={20} className="text-[#2E241B]" />
                </button>
                <div className="flex-1 flex items-center justify-center">
                    {isGeneral ? (
                        <div className="text-center">
                            <p className="font-semibold text-sm text-[#2E241B]">{cafeName}</p>
                            <p className="text-xs text-[#3E2723]/50">General Cafe Chat</p>
                        </div>
                    ) : traveler ? (
                        <div className="text-center">
                            <p className="font-semibold text-sm text-[#2E241B]">{traveler.name}</p>
                            <p className="text-xs text-[#3E2723]/50">{traveler.role} · {traveler.distance}</p>
                        </div>
                    ) : null}
                </div>
                <div className="w-10" />
            </div>
        );
    }

    // Desktop header
    return (
        <div className="flex items-center gap-3 h-14 px-4 border-b border-[#2C3E2D]/10 bg-white/80 backdrop-blur-sm">
            <div className="flex items-center gap-3 flex-1 min-w-0">
                {isGeneral ? (
                    <div className="h-10 w-10 rounded-full bg-[#C85A32]/15 flex items-center justify-center">
                        <span className="text-base">☕</span>
                    </div>
                ) : traveler ? (
                    <div className="relative h-10 w-10 flex-shrink-0">
                        {traveler.avatar ? (
                            <Image
                                src={traveler.avatar}
                                alt={traveler.name}
                                width={40}
                                height={40}
                                className="h-10 w-10 rounded-full object-cover"
                            />
                        ) : (
                            <div className="h-10 w-10 rounded-full bg-[#C85A32]/20 flex items-center justify-center">
                                <span className="text-sm font-semibold text-[#C85A32]">{traveler.name.charAt(0)}</span>
                            </div>
                        )}
                        <span className={cn(
                            "absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white",
                            traveler?.status === "online" ? "bg-green-500" : "bg-gray-400",
                        )} aria-hidden="true" />
                    </div>
                ) : null}

                <div className="min-w-0">
                    {isGeneral ? (
                        <>
                            <p className="font-semibold text-sm text-[#2E241B] truncate">{cafeName}</p>
                            <p className="text-xs text-[#3E2723]/50 flex items-center gap-1">
                                <span aria-hidden="true">👥</span>
                                General Cafe Chat
                            </p>
                        </>
                    ) : traveler ? (
                        <>
                            <p className="font-semibold text-sm text-[#2E241B] truncate">{traveler.name}</p>
                            <p className="text-xs text-[#3E2723]/50 flex items-center gap-1 truncate">
                                <MapPin size={10} aria-hidden="true" />
                                {traveler.role} · {traveler.distance} · {traveler.status === "online" ? "Nearby now" : "Away"}
                            </p>
                        </>
                    ) : null}
                </div>
            </div>
        </div>
    );
}