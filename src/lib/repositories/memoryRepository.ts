import type { Memory } from "@/src/types";

export interface MemoryRepository {
    getGuestbookMemories(): Promise<Memory[]>;
    getProfileFeedMemories(): Promise<Memory[]>;
    getMemoryById(id: string): Promise<Memory | null>;
}

export class MockMemoryRepository implements MemoryRepository {
    async getGuestbookMemories(): Promise<Memory[]> {
        const { guestbookMemories } = await import("@/src/data/mocks/guestbook");
        return guestbookMemories;
    }

    async getProfileFeedMemories(): Promise<Memory[]> {
        const { profileFeedMemories } = await import("@/src/data/mocks/guestbook");
        return profileFeedMemories;
    }

    async getMemoryById(id: string): Promise<Memory | null> {
        const { guestbookMemories } = await import("@/src/data/mocks/guestbook");
        return guestbookMemories.find((m) => m.id === id) ?? null;
    }
}

export const memoryRepository = new MockMemoryRepository();