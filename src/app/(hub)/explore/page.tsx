"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { X } from "lucide-react";
import { cn } from "@/src/lib/utils";
import {
    CafeHeader,
    TravelerList,
    ChatPanel,
} from "@/src/features/explore/components";
import {
    exploreTravelers,
    cafeRoom,
    initialMessages,
    type ChatTarget,
    type ChatMessage,
} from "@/src/features/explore/types";

const MiniMap = dynamic(
    () => import("@/src/features/explore/components/MiniRadar").then((mod) => mod.Radar),
    {
        ssr: false,
        loading: () => (
            <div className="h-48 w-full rounded-xl bg-[#F4F1EA] flex items-center justify-center border border-[#2C3E2D]/10">
                <div className="text-center text-[#3E2723]/50">
                    <p className="font-serif text-sm">Locating nearby travelers…</p>
                </div>
            </div>
        ),
    },
);

export default function ExplorePage() {
    const [activeChat, setActiveChat] = useState<ChatTarget>({ type: "general", id: cafeRoom.id });
    const [messages, setMessages] = useState<Record<string, ChatMessage[]>>(initialMessages);
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);
    const handleSendMessage = (text: string) => {
        const newMessage: ChatMessage = {
            id: `msg-${Date.now()}`,
            chatId: activeChat.id,
            senderId: "current-user",
            senderName: "You",
            text,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            isMine: true,
        };

        setMessages((prev) => ({
            ...prev,
            [activeChat.id]: [...(prev[activeChat.id] ?? []), newMessage],
        }));
    };

    const handleSelectChat = (chat: ChatTarget) => {
        setActiveChat(chat);
        if (typeof window !== "undefined" && window.innerWidth < 1024) {
            setIsMobileSidebarOpen(false);
            setIsMobileChatOpen(true);
        }
    };

    const handleBack = () => {
        setIsMobileChatOpen(false);
        setIsMobileSidebarOpen(true);
    };

    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 1024);
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    const showSidebar = isMobile ? isMobileSidebarOpen : true;
    const showChat = isMobile ? isMobileChatOpen : true;

    return (
        <div className="h-[calc(100vh-80px)] overflow-hidden bg-[#F4F1EA] p-4 lg:p-6 rounded-2xl lg:rounded-3xl">
            {/* Mobile: Sidebar */}
            {isMobile && showSidebar && (
                <div className="fixed inset-0 z-40 lg:hidden flex flex-col bg-white/95 backdrop-blur-sm">
                    <div className="flex items-center justify-between h-14 px-4 border-b border-[#2C3E2D]/10 bg-white/80 backdrop-blur-sm">
                        <button onClick={() => setIsMobileSidebarOpen(false)} className="p-2 rounded-lg hover:bg-[#F4F1EA] transition-colors" aria-label="Close">
                            <X size={20} className="text-[#2E241B]" />
                        </button>
                        <div className="flex-1 flex items-center justify-center">
                            <p className="font-semibold text-sm text-[#2E241B]">Nearby Travelers</p>
                        </div>
                        <div className="w-10" />
                    </div>
                    <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
                        <TravelerList
                            travelers={exploreTravelers}
                            activeChat={activeChat}
                            onSelectChat={handleSelectChat}
                            messages={messages}
                            cafeId={cafeRoom.id}
                            cafeName={cafeRoom.name}
                            travelerCount={cafeRoom.travelersNearby}
                        />
                    </div>
                </div>
            )}

            {/* Mobile: Chat */}
            {isMobile && showChat && activeChat && (
                <div className="fixed inset-0 z-50 lg:hidden flex flex-col bg-white/95 backdrop-blur-sm">
<ChatPanel
    activeChat={activeChat}
    travelers={exploreTravelers}
    allMessages={messages}
    cafeName={cafeRoom.name}
    onSendMessage={handleSendMessage}
    isMobile={true}
    onBack={handleBack}
                    />
                </div>
            )}

            {/* Desktop: Full App Layout */}
            <div className="hidden lg:flex h-full overflow-hidden gap-6">
                {/* SIDEBAR */}
                <aside className={cn(
                    "flex flex-col w-full max-w-md flex-shrink-0 border border-[#2C3E2D]/10 bg-white/60 shadow-[0_24px_60px_rgba(30,20,10,0.08)] rounded-[2rem]",
                    "h-full overflow-hidden isolate"
                )}>
                    <div className="flex flex-col h-full p-4">
                        <CafeHeader
                            cafeName={cafeRoom.name}
                            location={cafeRoom.location}
                            travelerCount={cafeRoom.travelersNearby}
                            activeRoom={cafeRoom.name}
                        />

                        <div className="relative h-48 flex-shrink-0 rounded-xl overflow-hidden border border-[#2C3E2D]/10 bg-[#F4F1EA]">
<MiniMap
    travelers={exploreTravelers}
    activeTravelerId={activeChat.type === "traveler" ? activeChat.id : null}
    onTravelerClick={(id) => handleSelectChat({ type: "traveler", id })}
/>
                        </div>

                        <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
                            <TravelerList
                                travelers={exploreTravelers}
                                activeChat={activeChat}
                                onSelectChat={handleSelectChat}
                                messages={messages}
                                cafeId={cafeRoom.id}
                                cafeName={cafeRoom.name}
                                travelerCount={cafeRoom.travelersNearby}
                            />
                        </div>
                    </div>
                </aside>

                {/* CHAT PANEL */}
                <div className="flex-1 flex flex-col min-w-0">
<ChatPanel
    activeChat={activeChat}
    travelers={exploreTravelers}
    allMessages={messages}
    cafeName={cafeRoom.name}
    onSendMessage={handleSendMessage}
    isMobile={false}
/>
                </div>
            </div>
        </div>
    );
}