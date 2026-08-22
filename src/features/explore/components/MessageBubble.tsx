import { cn } from "@/src/lib/utils";
import type { ChatMessage } from "@/src/features/explore/types";

interface MessageBubbleProps {
    message: ChatMessage;
    showSenderName: boolean;
}

export function MessageBubble({ message, showSenderName }: MessageBubbleProps) {
    const isMine = message.isMine;

    return (
        <div className={cn("flex gap-2 mb-3", isMine ? "justify-end" : "justify-start")}>
            {!isMine && showSenderName && (
                <div className="w-8 flex-shrink-0">
                    <p className="text-[10px] text-[#3E2723]/50 text-right pr-1">{message.senderName}</p>
                </div>
            )}

            <div className={cn(
                "max-w-[70%] rounded-2xl px-4 py-2.5",
                isMine
                    ? "bg-[#2C3E2D] text-[#F4F1EA] rounded-tr-sm"
                    : "bg-[#F4F1EA] text-[#2E241B] rounded-tl-sm",
            )}>
                <p className="text-sm leading-relaxed">{message.text}</p>
                <p className={cn(
                    "text-[10px] mt-1 text-right",
                    isMine ? "text-[#F4F1EA]/60" : "text-[#3E2723]/40",
                )}>
                    {message.timestamp}
                </p>
            </div>

            {isMine && <div className="w-8" />}
        </div>
    );
}