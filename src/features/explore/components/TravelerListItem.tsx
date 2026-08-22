import { MessageSquare } from "lucide-react";
import Image from "next/image";
import { cn } from "@/src/lib/utils";
import type { Traveler } from "@/src/features/explore/types";

interface TravelerListItemProps {
    traveler: Traveler;
    isActive: boolean;
    isGeneralChat: boolean;
    onClick: () => void;
    lastMessage?: string;
}

export function TravelerListItem({ traveler, isActive, isGeneralChat, onClick, lastMessage }: TravelerListItemProps) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 text-left",
                isActive
                    ? "bg-[#C85A32]/10 border border-[#C85A32]/20"
                    : "hover:bg-[#F4F1EA] border border-transparent",
            )}
        >
            <div className="relative flex-shrink-0">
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
                    "absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-white",
                    traveler.status === "online" ? "bg-green-500" : "bg-gray-400",
                )} aria-hidden="true" />
            </div>

            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                    <p className={cn(
                        "font-semibold text-sm truncate",
                        isGeneralChat ? "text-[#2E241B]" : "text-[#2E241B]",
                    )}>
                        {traveler.name}
                    </p>
                    <span className={cn(
                        "text-[10px] font-medium uppercase tracking-[0.1em] whitespace-nowrap",
                        isGeneralChat ? "text-[#C85A32]" : "text-[#3E2723]/50",
                    )}>
                        {isGeneralChat ? "General" : traveler.distance}
                    </span>
                </div>

                {!isGeneralChat && (
                    <p className="text-xs text-[#3E2723]/50 truncate">{traveler.role}</p>
                )}

                {lastMessage && !isGeneralChat && (
                    <p className="text-xs text-[#3E2723]/40 truncate flex items-center gap-1.5">
                        <MessageSquare size={10} aria-hidden="true" />
                        {lastMessage}
                    </p>
                )}
            </div>

            {isActive && (
                <div className="w-1 h-8 rounded-r-full bg-[#C85A32]" aria-hidden="true" />
            )}
        </button>
    );
}