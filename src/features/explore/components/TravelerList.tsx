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
        <div className="flex-1 min-h-0 overflow-y-auto px-1 lg:p-4 pb-1 lg:pb-4 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-terracotta [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-[#C85A32]/40 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb:hover]:bg-[#C85A32]/60">
            {/* General Cafe Chat */}
            <div className="mb-5 lg:mb-4">
                <AnimatePresence mode="popLayout">
                    <motion.button
                        key="general-chat"
                        layout
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        onClick={() => onSelectChat({ type: "general", id: generalChatId })}
                        className={cn(
                            "w-full flex items-center gap-4 p-4 rounded-[20px] lg:rounded-xl transition-all duration-200 text-left active:scale-[0.98] min-h-[80px]",
                            isGeneralActive
                                ? "bg-[#C85A32]/10 border border-[#C85A32]/20 shadow-[0_2px_8px_rgba(200,90,50,0.08)]"
                                : "bg-white/40 lg:bg-transparent hover:bg-[#F4F1EA] active:bg-[#C85A32]/5 border border-[#2C3E2D]/5 lg:border-transparent",
                        )}
                    >
                        <div className="relative flex-shrink-0">
                            <div className="h-12 w-12 rounded-full bg-[#C85A32]/15 flex items-center justify-center">
                                <span className="text-lg font-semibold text-[#C85A32]">☕</span>
                            </div>
                            <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-[2.5px] border-white bg-green-500" aria-hidden="true" />
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                                <p className="font-semibold text-[15px] text-[#2E241B] truncate">{cafeName}</p>
                                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#C85A32] shrink-0 ml-2">General</span>
                            </div>
                            <p className="text-xs text-[#3E2723]/60 truncate mt-0.5">General Cafe Chat</p>
                            <p className="text-[11px] font-medium text-[#3E2723]/50 flex items-center gap-1.5 mt-1.5">
                                <span aria-hidden="true">👥</span>
                                {travelerCount} travelers nearby
                            </p>
                        </div>
                    </motion.button>
                </AnimatePresence>
            </div>

            {/* Mobile "Nearby Travelers" Label */}
            <h3 className="lg:hidden text-[11px] font-bold uppercase tracking-[0.15em] text-[#C85A32] mb-3 mt-1 px-4">
                Nearby Travelers
            </h3>

            {/* Traveler List items */}
            <div className="space-y-2 lg:space-y-1">
                <AnimatePresence mode="popLayout">
                    {travelers.map((traveler, index) => (
                        <motion.div
                            key={traveler.id}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ delay: index * 0.05 }}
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