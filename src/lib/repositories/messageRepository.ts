import type { ChatMessage, ChatTarget } from "@/src/types";

export interface MessageRepository {
    getInitialMessages(): Promise<Record<string, ChatMessage[]>>;
    getMessagesForChat(chatId: string): Promise<ChatMessage[]>;
    sendMessage(chatId: string, message: Omit<ChatMessage, "id">): Promise<ChatMessage>;
}

export class MockMessageRepository implements MessageRepository {
    async getInitialMessages(): Promise<Record<string, ChatMessage[]>> {
        const { initialMessages } = await import("@/src/data/mocks/explore");
        return initialMessages;
    }

    async getMessagesForChat(chatId: string): Promise<ChatMessage[]> {
        const { initialMessages } = await import("@/src/data/mocks/explore");
        return initialMessages[chatId] ?? [];
    }

    async sendMessage(chatId: string, message: Omit<ChatMessage, "id">): Promise<ChatMessage> {
        const newMessage: ChatMessage = {
            ...message,
            id: `msg-${Date.now()}`,
        };
        return newMessage;
    }
}

export const messageRepository = new MockMessageRepository();