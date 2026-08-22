import { Send } from "lucide-react";
import { useRef, useState, FormEvent } from "react";
import { cn } from "@/src/lib/utils";

interface ChatInputProps {
    onSend: (text: string) => void;
    disabled?: boolean;
    placeholder?: string;
}

export function ChatInput({ onSend, disabled = false, placeholder = "Write a message..." }: ChatInputProps) {
    const [draft, setDraft] = useState("");
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const text = draft.trim();
        if (!text) return;

        onSend(text);
        setDraft("");
        // Reset height
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
        }
    };

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        setDraft(value);
        // Auto-resize textarea
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            const text = draft.trim();
            if (text) {
                onSend(text);
                setDraft("");
                if (textareaRef.current) {
                    textareaRef.current.style.height = "auto";
                }
            }
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex items-end gap-2 p-4 border-t border-[#2C3E2D]/10 bg-white/80 backdrop-blur-sm">
            <div className="flex-1 relative">
                <textarea
                    ref={textareaRef}
                    value={draft}
                    onChange={handleInput}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    disabled={disabled}
                    className={cn(
                        "w-full bg-[#F4F1EA] border border-[#2C3E2D]/10 rounded-2xl px-4 py-3 text-sm text-[#2E241B] placeholder:text-[#3E2723]/40",
                        "focus:outline-none focus:ring-2 focus:ring-[#C85A32]/30 focus:border-transparent",
                        "resize-none transition-all duration-200",
                        disabled && "opacity-50 cursor-not-allowed",
                    )}
                    rows={1}
                    style={{ minHeight: "44px", maxHeight: "120px" }}
                />
            </div>

            <button
                type="submit"
                disabled={disabled || !draft.trim()}
                className={cn(
                    "flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center transition-all duration-200",
                    "bg-[#C85A32] text-[#F4F1EA]",
                    "hover:brightness-110 active:scale-95",
                    "disabled:opacity-40 disabled:cursor-not-allowed",
                )}
                aria-label="Send message"
            >
                <Send size={18} strokeWidth={2.5} />
            </button>
        </form>
    );
}