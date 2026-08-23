import type { GuestbookEntry } from "@/src/types";

export interface GuestbookRepository {
    getGuestbookEntries(): Promise<GuestbookEntry[]>;
}

export class MockGuestbookRepository implements GuestbookRepository {
    async getGuestbookEntries(): Promise<GuestbookEntry[]> {
        return [
            {
                id: "gb-1",
                name: "David K.",
                avatar: "D",
                location: "Spiti Valley",
                date: "3 days ago",
                message: "Our paths crossed at the highest post office in the world. Safe travels ahead.",
            },
            {
                id: "gb-2",
                name: "Sarah M.",
                avatar: "S",
                location: "Nako Village",
                date: "1 week ago",
                message: "Shared a warm fire and stories of the road. Let's cross paths again.",
            },
            {
                id: "gb-3",
                name: "Rahul T.",
                avatar: "R",
                location: "Old Mandi",
                date: "2 weeks ago",
                message: "One shared glance at the market was enough to spark a full day of wandering.",
            },
        ];
    }
}

export const guestbookRepository = new MockGuestbookRepository();