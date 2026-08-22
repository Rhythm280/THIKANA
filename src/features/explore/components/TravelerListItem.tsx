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
                "w-full flex items-center gap-4 p-3 lg:gap-3 lg:p-3 rounded-[16px] transition-all duration-200 text-left active:scale-[0.98] min-h-[72px]",
                isActive
                    ? "bg-[#C85A32]/10 border border-[#C85A32]/20 shadow-[0_2px_8px_rgba(200,90,50,0.08)]"
                    : "hover:bg-[#F4F1EA] active:bg-[#C85A32]/5 border border-transparent",
            )}
        >
            <div className="relative flex-shrink-0">
                {traveler.avatar ? (
                    <Image
                        src={traveler.avatar}
                        alt={traveler.name}
                        width={46}
                        height={46}
                        className="h-[46px] w-[46px] rounded-full object-cover"
                    />
                ) : (
                    <div className="h-[46px] w-[46px] rounded-full bg-[#C85A32]/20 flex items-center justify-center">
                        <span className="text-[15px] font-semibold text-[#C85A32]">{traveler.name.charAt(0)}</span>
                    </div>
                )}
                <span className={cn(
                    "absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-[2.5px] border-white",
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
                    <p className="text-[13px] text-[#3E2723]/60 truncate mt-0.5">{traveler.role}</p>
                )}

                {lastMessage && !isGeneralChat && (
                    <p className="text-[12px] text-[#3E2723]/40 flex items-center gap-1.5 mt-1">
                        <MessageSquare size={11} className="shrink-0" aria-hidden="true" />
                        <span className="truncate">{lastMessage}</span>
                    </p>
                )}
            </div>

            {isActive && (
                <div className="w-1 h-8 rounded-r-full bg-[#C85A32]" aria-hidden="true" />
            )}
        </button>
    );
}