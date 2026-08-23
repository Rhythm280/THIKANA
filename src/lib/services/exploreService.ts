import { travelerRepository } from "@/src/lib/repositories/travelerRepository";
import { messageRepository } from "@/src/lib/repositories/messageRepository";
import type { Traveler, ChatMessage, ChatTarget } from "@/src/types";

export interface ExploreService {
    getNearbyTravelers(): Promise<Traveler[]>;
    getCafeRoom(): Promise<{ id: string; name: string; location: string; travelersNearby: number }>;
    getInitialMessages(): Promise<Record<string, ChatMessage[]>>;
    getMessagesForChat(chatId: string): Promise<ChatMessage[]>;
    sendMessage(chatId: string, message: Omit<ChatMessage, "id">): Promise<ChatMessage>;
    getTravelerById(id: string): Promise<Traveler | null>;
}

export class ExploreServiceImpl implements ExploreService {
    async getNearbyTravelers(): Promise<Traveler[]> {
        return travelerRepository.getNearbyTravelers();
    }

    async getCafeRoom(): Promise<{ id: string; name: string; location: string; travelersNearby: number }> {
        return travelerRepository.getCafeRoom();
    }

    async getInitialMessages(): Promise<Record<string, ChatMessage[]>> {
        return messageRepository.getInitialMessages();
    }

    async getMessagesForChat(chatId: string): Promise<ChatMessage[]> {
        return messageRepository.getMessagesForChat(chatId);
    }

    async sendMessage(chatId: string, message: Omit<ChatMessage, "id">): Promise<ChatMessage> {
        return messageRepository.sendMessage(chatId, message);
    }

    async getTravelerById(id: string): Promise<Traveler | null> {
        return travelerRepository.getTravelerById(id);
    }
}

export const exploreService = new ExploreServiceImpl();