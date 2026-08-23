"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { cn } from "@/src/lib/utils";
import {
    CafeHeader,
    TravelerList,
    ChatPanel,
} from "@/src/features/explore/components";
import type { ChatTarget, ChatMessage, Traveler } from "@/src/types";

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

interface ExploreClientProps {
    initialTravelers: Traveler[];
    initialCafeRoom: { id: string; name: string; location: string; travelersNearby: number };
    initialMessages: Record<string, ChatMessage[]>;
}

export function ExploreClient({ initialTravelers, initialCafeRoom, initialMessages }: ExploreClientProps) {
    const [activeChat, setActiveChat] = useState<ChatTarget>({ type: "general", id: initialCafeRoom.id });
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
        <div className="-mx-4 -my-6 sm:-mx-6 sm:-my-8 lg:mx-0 lg:my-0 h-[calc(100dvh-64px)] lg:h-[calc(100dvh-80px)] overflow-hidden bg-[#F4F1EA] lg:p-6 lg:rounded-3xl relative">

            {/* MOBILE VIEW */}
            <div className={cn(
                "flex lg:hidden flex-col h-full w-full bg-[#F4F1EA]",
                showChat ? "hidden" : "flex"
            )}>
                {/* CafeHeader */}
                <div className="shrink-0 pt-4 px-4 pb-0">
                    <CafeHeader
                        cafeName={initialCafeRoom.name}
                        location={initialCafeRoom.location}
                        travelerCount={initialCafeRoom.travelersNearby}
                        activeRoom={initialCafeRoom.name}
                    />
                </div>

                {/* Radar */}
                <div className="relative shrink-0 h-[160px] mx-4 mt-4 rounded-3xl overflow-hidden shadow-[inset_0_0_0_1px_rgba(44,62,45,0.06),inset_0_8px_30px_rgba(44,62,45,0.04)] bg-[#F4F1EA]">
                    <MiniMap
                        travelers={initialTravelers}
                        activeTravelerId={activeChat.type === "traveler" ? activeChat.id : null}
                        onTravelerClick={(id) => handleSelectChat({ type: "traveler", id })}
                    />
                </div>

                {/* Traveler List (Scrollable Sheet) */}
                <div className="flex-1 min-h-0 flex flex-col bg-white/40 rounded-3xl border border-[#2C3E2D]/10 overflow-hidden shadow-[0_-4px_24px_rgba(30,20,10,0.02)] m-4 p-3 pt-4">
                    <TravelerList
                        travelers={initialTravelers}
                        activeChat={activeChat}
                        onSelectChat={handleSelectChat}
                        messages={messages}
                        cafeId={initialCafeRoom.id}
                        cafeName={initialCafeRoom.name}
                        travelerCount={initialCafeRoom.travelersNearby}
                    />
                </div>
            </div>

            {/* MOBILE CHAT VIEW */}
            <div className={cn(
                "flex lg:hidden flex-col h-full w-full bg-[#F4F1EA]",
                !showChat ? "hidden" : "flex"
            )}>
                <ChatPanel
                    activeChat={activeChat}
                    travelers={initialTravelers}
                    allMessages={messages}
                    cafeName={initialCafeRoom.name}
                    onSendMessage={handleSendMessage}
                    isMobile={true}
                    onBack={handleBack}
                />
            </div>

            {/* DESKTOP VIEW */}
            <div className="hidden lg:flex h-full w-full overflow-hidden gap-6">
                {/* SIDEBAR */}
                <aside className={cn(
                    "flex flex-col w-full max-w-md flex-shrink-0 border border-[#2C3E2D]/10 bg-white/60 shadow-[0_24px_60px_rgba(30,20,10,0.08)] rounded-[2rem]",
                    "h-full overflow-hidden isolate"
                )}>
                    <div className="flex flex-col h-full p-4">
                        <CafeHeader
                            cafeName={initialCafeRoom.name}
                            location={initialCafeRoom.location}
                            travelerCount={initialCafeRoom.travelersNearby}
                            activeRoom={initialCafeRoom.name}
                        />

                        <div className="relative h-48 flex-shrink-0 rounded-xl overflow-hidden border border-[#2C3E2D]/10 bg-[#F4F1EA] my-4">
                            <MiniMap
                                travelers={initialTravelers}
                                activeTravelerId={activeChat.type === "traveler" ? activeChat.id : null}
                                onTravelerClick={(id) => handleSelectChat({ type: "traveler", id })}
                            />
                        </div>

                        <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
                            <TravelerList
                                travelers={initialTravelers}
                                activeChat={activeChat}
                                onSelectChat={handleSelectChat}
                                messages={messages}
                                cafeId={initialCafeRoom.id}
                                cafeName={initialCafeRoom.name}
                                travelerCount={initialCafeRoom.travelersNearby}
                            />
                        </div>
                    </div>
                </aside>

                {/* CHAT PANEL */}
                <div className="flex-1 flex flex-col min-w-0">
                    <ChatPanel
                        activeChat={activeChat}
                        travelers={initialTravelers}
                        allMessages={messages}
                        cafeName={initialCafeRoom.name}
                        onSendMessage={handleSendMessage}
                        isMobile={false}
                    />
                </div>
            </div>
        </div>
    );
}