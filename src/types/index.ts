export interface Coordinates {
    latitude: number;
    longitude: number;
}

/**
 * Unified Traveler type combining both profile and nearby traveler concepts.
 * Fields specific to profile view (journeys, places, paths) are optional.
 * Fields specific to nearby/explore view (distance, coordinates, status) are optional.
 * Location is optional for nearby/explore travelers who use distance/coordinates instead.
 */
export interface Traveler {
    id: string;
    name: string;
    role: string;
    location?: string;
    avatar?: string;
    // Profile-specific fields
    journeys?: number;
    places?: number;
    paths?: number;
    // Explore/nearby-specific fields
    distance?: string;
    coordinates?: Coordinates;
    status?: "online" | "away";
}

export type PinCategory = "tip" | "warning" | "note";

export interface Chronicle {
    id: string;
    title: string;
    location: string;
    coordinates: string;
    excerpt: string;
    content: string[];
    author: Traveler;
    readTime: string;
    image: string;
    tags: string[];
    upvotes: number;
    bookmarked: boolean;
}

export interface PromisePin {
    id: string;
    title: string;
    category: PinCategory;
    latitude: number;
    longitude: number;
    description: string;
    location: string;
    author: string;
    createdAt: string;
}

export interface Memory {
    id: string;
    image: string;
    imageAlt: string;
    location: string;
    traveler: string;
    travelerRole: string;
    story: string;
    timestamp: string;
    pathsCrossed: number;
    coordinates: Coordinates;
    isActiveProximity?: boolean;
}

export type ChatTarget =
    | {
          type: "general";
          id: string;
      }
    | {
          type: "traveler";
          id: string;
      };

export interface ChatMessage {
    id: string;
    chatId: string;
    senderId: string;
    senderName: string;
    text: string;
    timestamp: string;
    isMine: boolean;
}

export interface GuestbookEntry {
    id: string;
    name: string;
    avatar: string;
    location: string;
    date: string;
    message: string;
}