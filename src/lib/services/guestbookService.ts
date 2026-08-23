import { guestbookRepository } from "@/src/lib/repositories/guestbookRepository";
import type { GuestbookEntry } from "@/src/types";

export interface GuestbookService {
    getGuestbookEntries(): Promise<GuestbookEntry[]>;
}

export class GuestbookServiceImpl implements GuestbookService {
    async getGuestbookEntries(): Promise<GuestbookEntry[]> {
        return guestbookRepository.getGuestbookEntries();
    }
}

export const guestbookService = new GuestbookServiceImpl();