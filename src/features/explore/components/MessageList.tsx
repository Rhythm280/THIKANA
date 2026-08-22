import { AnimatePresence, motion } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import type { ChatMessage } from "@/src/features/explore/types";
import { MessageBubble } from "@/src/features/explore/components/MessageBubble";

interface MessageListProps {
    messages: ChatMessage[];
    isGeneral: boolean;
    isEmpty: boolean;
    emptyTitle: string;
    emptyDescription: string;
}

export function MessageList({ messages, isGeneral, isEmpty, emptyTitle, emptyDescription }: MessageListProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [shouldAutoScroll, setShouldAutoScroll] = useState(false);
    const hasMountedRef = useRef(false);

    useEffect(() => {
        hasMountedRef.current = true;
    }, []);

    const prevChatIdRef = useRef<string | null>(null);
    const prevMessagesLengthRef = useRef(messages.length);

    useEffect(() => {
        if (!containerRef.current || !hasMountedRef.current) return;

        const currentChatId = messages[0]?.chatId ?? null;
        const isChatSwitch = currentChatId !== prevChatIdRef.current;
        const isNewMessage = !isChatSwitch && messages.length > prevMessagesLengthRef.current;
        const lastMessage = messages[messages.length - 1];

        if (isChatSwitch) {
            // Jump to bottom immediately when opening a new chat
            containerRef.current.scrollTop = containerRef.current.scrollHeight;
        } else if (isNewMessage && (shouldAutoScroll || lastMessage?.isMine)) {
            // Smooth scroll for new messages
            containerRef.current.scrollTo({
                top: containerRef.current.scrollHeight,
                behavior: "smooth",
            });
        }

        prevChatIdRef.current = currentChatId;
        prevMessagesLengthRef.current = messages.length;
    }, [messages, shouldAutoScroll]);

    const handleScroll = () => {
        if (!containerRef.current) return;
        const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
        const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
        setShouldAutoScroll(isNearBottom);
    };

    if (isEmpty) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                <div className="h-16 w-16 rounded-full bg-[#F4F1EA] flex items-center justify-center mb-4">
                    <span className="text-2xl">💬</span>
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#2E241B] mb-1">{emptyTitle}</h3>
                <p className="text-sm text-[#3E2723]/50 max-w-xs">{emptyDescription}</p>
            </div>
        );
    }

    return (
        <div
            ref={containerRef}
            className="flex-1 overflow-y-auto p-6 space-y-1"
            onScroll={handleScroll}
        >
            <AnimatePresence mode="popLayout">
                {messages.map((message, index) => (
                    <motion.div
                        key={message.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ delay: index * 0.03 }}
                    >
                        <MessageBubble message={message} showSenderName={isGeneral} />
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}