import { cn } from "@/src/lib/utils";
import type { ChatTarget, Traveler, ChatMessage } from "@/src/features/explore/types";
import { ChatHeader } from "@/src/features/explore/components/ChatHeader";
import { MessageList } from "@/src/features/explore/components/MessageList";
import { ChatInput } from "@/src/features/explore/components/ChatInput";

interface ChatPanelProps {
    activeChat: ChatTarget;
    travelers: Traveler[];
    allMessages: Record<string, ChatMessage[]>;
    cafeName: string;
    onSendMessage: (text: string) => void;
    isMobile: boolean;
    onBack?: () => void;
}

export function ChatPanel({
    activeChat,
    travelers,
    allMessages,
    cafeName,
    onSendMessage,
    isMobile,
    onBack,
}: ChatPanelProps) {
    const isGeneral = activeChat.type === "general";
    const traveler = travelers.find((t) => t.id === activeChat.id);
    const chatMessages = allMessages[activeChat.id] ?? [];
    const isEmpty = chatMessages.length === 0;

    return (
        <div className={cn(
            "flex flex-col h-full bg-[#F4F1EA] lg:bg-white/60 lg:rounded-[2rem] lg:border border-[#2C3E2D]/10 lg:shadow-[0_24px_60px_rgba(30,20,10,0.08)] overflow-hidden isolate",
        )}>
            <ChatHeader
                activeChat={activeChat}
                travelers={travelers}
                cafeName={cafeName}
                isMobile={isMobile}
                onBack={onBack}
            />

            <div className="flex-1 min-h-0 overflow-hidden">
                <MessageList
                    messages={chatMessages}
                    isGeneral={isGeneral}
                    isEmpty={isEmpty}
                    emptyTitle={isGeneral ? "No stories shared yet" : "Start the conversation"}
                    emptyDescription={isGeneral
                        ? "Be the first to say hello in the cafe."
                        : `Send ${traveler?.name || "them"} a message to start your conversation.`}
                />
            </div>

            <ChatInput
                onSend={onSendMessage}
                placeholder={isGeneral ? "Share a note with the cafe..." : "Write a message..."}
            />
        </div>
    );
}