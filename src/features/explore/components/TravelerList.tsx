import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/src/lib/utils";
import type { Traveler, ChatTarget, ChatMessage } from "@/src/features/explore/types";
import { TravelerListItem } from "@/src/features/explore/components/TravelerListItem";

interface TravelerListProps {
    travelers: Traveler[];
    activeChat: ChatTarget;
    onSelectChat: (chat: ChatTarget) => void;
    messages: Record<string, ChatMessage[]>;
    cafeId: string;
    cafeName: string;
    travelerCount: number;
}

export function TravelerList({ travelers, activeChat, onSelectChat, messages, cafeId, cafeName, travelerCount }: TravelerListProps) {
    const generalChatId = cafeId;
    const isGeneralActive = activeChat.type === "general" && activeChat.id === generalChatId;

    const getLastMessage = (chatId: string) => {
        const chatMessages = messages[chatId];
        if (!chatMessages || chatMessages.length === 0) return undefined;
        const last = chatMessages[chatMessages.length - 1];
        return `${last.senderName}: ${last.text}`;
    };

    return (
        <div className="flex-1 min-h-0 overflow-y-auto space-y-1 p-4 pb-20 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-terracotta [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-[#C85A32]/40 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb:hover]:bg-[#C85A32]/60">
            {/* General Cafe Chat */}
            <AnimatePresence mode="popLayout">
                <motion.button
                    key="general-chat"
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    onClick={() => onSelectChat({ type: "general", id: generalChatId })}
                    className={cn(
                        "w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 text-left",
                        isGeneralActive
                            ? "bg-[#C85A32]/10 border border-[#C85A32]/20"
                            : "hover:bg-[#F4F1EA] border border-transparent",
                    )}
                >
                    <div className="relative flex-shrink-0">
                        <div className="h-10 w-10 rounded-full bg-[#C85A32]/15 flex items-center justify-center">
                            <span className="text-sm font-semibold text-[#C85A32]">☕</span>
                        </div>
                        <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-white bg-green-500" aria-hidden="true" />
                    </div>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                            <p className="font-semibold text-sm text-[#2E241B]">{cafeName}</p>
                            <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#C85A32]">General</span>
                        </div>
                        <p className="text-xs text-[#3E2723]/50 truncate">General Cafe Chat</p>
                        <p className="text-xs text-[#3E2723]/40 flex items-center gap-1.5 mt-1">
                            <span aria-hidden="true">💬</span>
                            {travelerCount} travelers nearby
                        </p>
                    </div>

                    {isGeneralActive && <div className="w-1 h-8 rounded-r-full bg-[#C85A32]" aria-hidden="true" />}
                </motion.button>
            </AnimatePresence>

            {/* Traveler List */}
            <div className="pt-2">
                <p className="px-3 text-[10px] uppercase tracking-[0.2em] text-[#C85A32] font-medium mb-2">Nearby Travelers</p>
                <AnimatePresence mode="popLayout">
                    {travelers.map((traveler, index) => (
                        <motion.div
                            key={traveler.id}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ delay: index * 0.04 }}
                        >
                            <TravelerListItem
                                traveler={traveler}
                                isActive={activeChat.type === "traveler" && activeChat.id === traveler.id}
                                isGeneralChat={false}
                                onClick={() => onSelectChat({ type: "traveler", id: traveler.id })}
                                lastMessage={getLastMessage(traveler.id)}
                            />
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}