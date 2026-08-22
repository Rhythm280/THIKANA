export interface Coordinates {
    latitude: number;
    longitude: number;
}

export interface Traveler {
    id: string;
    name: string;
    role: string;
    distance: string;
    avatar?: string;
    coordinates: Coordinates;
    status: "online" | "away";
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

export const exploreTravelers: Traveler[] = [
    {
        id: "t-1",
        name: "Mira",
        role: "Photographer",
        distance: "0.8 km",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80",
        coordinates: { latitude: 32.2461, longitude: 78.0349 },
        status: "online",
    },
    {
        id: "t-2",
        name: "Asha",
        role: "Night Market Archivist",
        distance: "1.2 km",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80",
        coordinates: { latitude: 32.2600, longitude: 78.0500 },
        status: "online",
    },
    {
        id: "t-3",
        name: "Rohit",
        role: "Mountain Guide",
        distance: "1.7 km",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80",
        coordinates: { latitude: 32.2300, longitude: 78.0200 },
        status: "away",
    },
    {
        id: "t-4",
        name: "Tara",
        role: "Documentary Traveler",
        distance: "2.1 km",
        avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=100&q=80",
        coordinates: { latitude: 32.2700, longitude: 78.0600 },
        status: "online",
    },
    {
        id: "t-5",
        name: "Arjun",
        role: "Pilgrim Photographer",
        distance: "2.5 km",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=100&q=80",
        coordinates: { latitude: 32.2100, longitude: 78.0000 },
        status: "online",
    },
    {
        id: "t-6",
        name: "Priya",
        role: "Fossil Collector",
        distance: "2.8 km",
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80",
        coordinates: { latitude: 32.2500, longitude: 78.0700 },
        status: "away",
    },
{
        id: "t-7",
        name: "Kiran",
        role: "Tea Sommelier",
        distance: "3.1 km",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80",
        coordinates: { latitude: 32.2200, longitude: 78.0100 },
        status: "online",
    },
    {
        id: "t-8",
        name: "Leila",
        role: "Desert Navigator",
        distance: "3.5 km",
        avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=100&q=80",
        coordinates: { latitude: 32.2800, longitude: 78.0800 },
        status: "online",
    },
    {
        id: "t-9",
        name: "Dev",
        role: "Mountain Photographer",
        distance: "4.2 km",
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80",
        coordinates: { latitude: 32.2000, longitude: 77.9900 },
        status: "away",
    },
    {
        id: "t-10",
        name: "Sonia",
        role: "Cultural Anthropologist",
        distance: "4.8 km",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80",
        coordinates: { latitude: 32.2900, longitude: 78.0900 },
        status: "online",
    },
    {
        id: "t-11",
        name: "Ravi",
        role: "Trekking Guide",
        distance: "5.3 km",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=100&q=80",
        coordinates: { latitude: 32.1800, longitude: 77.9700 },
        status: "away",
    },
    {
        id: "t-12",
        name: "Ananya",
        role: "Cultural Anthropologist",
        distance: "5.9 km",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80",
        coordinates: { latitude: 32.3000, longitude: 78.1000 },
        status: "online",
    },
    {
        id: "t-13",
        name: "Vikram",
        role: "High Altitude Trekker",
        distance: "6.4 km",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80",
        coordinates: { latitude: 32.1700, longitude: 77.9600 },
        status: "away",
    },
    {
        id: "t-14",
        name: "Meera",
        role: "Yoga Instructor",
        distance: "7.1 km",
        avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=100&q=80",
        coordinates: { latitude: 32.3100, longitude: 78.1100 },
        status: "online",
    },
    {
        id: "t-15",
        name: "Kabir",
        role: "Adventure Writer",
        distance: "7.8 km",
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80",
        coordinates: { latitude: 32.1600, longitude: 77.9500 },
        status: "away",
    },
];

export const cafeRoom = {
    id: "cafe-spiti",
    name: "Spiti Valley Cafe",
    location: "Kaza, Spiti Valley",
    travelersNearby: 15,
};

export const initialMessages: Record<string, ChatMessage[]> = {
    "cafe-spiti": [
        {
            id: "msg-1",
            chatId: "cafe-spiti",
            senderId: "t-1",
            senderName: "Mira",
            text: "Anyone heading toward Kaza this afternoon?",
            timestamp: "10:42 AM",
            isMine: false,
        },
        {
            id: "msg-2",
            chatId: "cafe-spiti",
            senderId: "t-2",
            senderName: "Asha",
            text: "I'm planning to leave around 2 PM. The road to Losar is clear.",
            timestamp: "10:45 AM",
            isMine: false,
        },
        {
            id: "msg-3",
            chatId: "cafe-spiti",
            senderId: "t-3",
            senderName: "Rohit",
            text: "The pass at Kunzum is open. Great visibility today.",
            timestamp: "10:48 AM",
            isMine: false,
        },
        {
            id: "msg-4",
            chatId: "cafe-spiti",
            senderId: "current-user",
            senderName: "You",
            text: "Thanks for the road update! Might join you all.",
            timestamp: "10:50 AM",
            isMine: true,
        },
        {
            id: "msg-5",
            chatId: "cafe-spiti",
            senderId: "t-4",
            senderName: "Tara",
            text: "There's a great chai spot near the monastery if you stop there.",
            timestamp: "10:52 AM",
            isMine: false,
        },
    ],
    "t-1": [
        {
            id: "msg-t1-1",
            chatId: "t-1",
            senderId: "t-1",
            senderName: "Mira",
            text: "The light at Dhankar monastery is incredible right now.",
            timestamp: "9:15 AM",
            isMine: false,
        },
        {
            id: "msg-t1-2",
            chatId: "t-1",
            senderId: "current-user",
            senderName: "You",
            text: "I've been wanting to shoot there. Worth the detour?",
            timestamp: "9:18 AM",
            isMine: true,
        },
        {
            id: "msg-t1-3",
            chatId: "t-1",
            senderId: "t-1",
            senderName: "Mira",
            text: "Absolutely. The morning light hits the stupas perfectly. Come before noon.",
            timestamp: "9:20 AM",
            isMine: false,
        },
    ],
    "t-2": [
        {
            id: "msg-t2-1",
            chatId: "t-2",
            senderId: "t-2",
            senderName: "Asha",
            text: "Found an amazing spot for stargazing near Langza.",
            timestamp: "Yesterday",
            isMine: false,
        },
        {
            id: "msg-t2-2",
            chatId: "t-2",
            senderId: "current-user",
            senderName: "You",
            text: "Langza has the best night skies. No light pollution at all.",
            timestamp: "Yesterday",
            isMine: true,
        },
    ],
    "t-3": [],
    "t-4": [
        {
            id: "msg-t4-1",
            chatId: "t-4",
            senderId: "t-4",
            senderName: "Tara",
            text: "The fossil trails near Hikkim are incredible.",
            timestamp: "2 days ago",
            isMine: false,
        },
    ],
    "t-5": [
        {
            id: "msg-t5-1",
            chatId: "t-5",
            senderId: "t-5",
            senderName: "Arjun",
            text: "The sunrise at Chandratal was magical today.",
            timestamp: "2 hours ago",
            isMine: false,
        },
        {
            id: "msg-t5-2",
            chatId: "t-5",
            senderId: "current-user",
            senderName: "You",
            text: "I've heard it's one of the best sunrise spots in Spiti!",
            timestamp: "1 hour ago",
            isMine: true,
        },
    ],
    "t-6": [
        {
            id: "msg-t6-1",
            chatId: "t-6",
            senderId: "t-6",
            senderName: "Priya",
            text: "Found some rare fossils near Langza today.",
            timestamp: "3 hours ago",
            isMine: false,
        },
    ],
    "t-7": [
        {
            id: "msg-t7-1",
            chatId: "t-7",
            senderId: "t-7",
            senderName: "Kiran",
            text: "The butter tea at this cafe is exceptional.",
            timestamp: "30 min ago",
            isMine: false,
        },
    ],
    "t-8": [
        {
            id: "msg-t8-1",
            chatId: "t-8",
            senderId: "t-8",
            senderName: "Leila",
            text: "The desert blooms are incredible this season.",
            timestamp: "1 hour ago",
            isMine: false,
        },
    ],
    "t-9": [
        {
            id: "msg-t9-1",
            chatId: "t-9",
            senderId: "t-9",
            senderName: "Dev",
            text: "Caught the milky way perfectly over Key Monastery.",
            timestamp: "Yesterday",
            isMine: false,
        },
    ],
    "t-10": [
        {
            id: "msg-t10-1",
            chatId: "t-10",
            senderId: "t-10",
            senderName: "Sonia",
            text: "The local festival at Kaza starts tomorrow!",
            timestamp: "3 hours ago",
            isMine: false,
        },
    ],
    "t-11": [
        {
            id: "msg-t11-1",
            chatId: "t-11",
            senderId: "t-11",
            senderName: "Ravi",
            text: "Trail to Pin Valley is clear now.",
            timestamp: "4 hours ago",
            isMine: false,
        },
    ],
    "t-12": [
        {
            id: "msg-t12-1",
            chatId: "t-12",
            senderId: "t-12",
            senderName: "Ananya",
            text: "Snow leopard spotted near Kibber!",
            timestamp: "2 hours ago",
            isMine: false,
        },
    ],
    "t-13": [
        {
            id: "msg-t13-1",
            chatId: "t-13",
            senderId: "t-13",
            senderName: "Vikram",
            text: "Acclimatized well at 4500m. Ready for the pass.",
            timestamp: "5 hours ago",
            isMine: false,
        },
    ],
    "t-14": [
        {
            id: "msg-t14-1",
            chatId: "t-14",
            senderId: "t-14",
            senderName: "Meera",
            text: "Sunrise yoga at Chandratal was transcendental.",
            timestamp: "6 hours ago",
            isMine: false,
        },
    ],
    "t-15": [
        {
            id: "msg-t15-1",
            chatId: "t-15",
            senderId: "t-15",
            senderName: "Kabir",
            text: "Writing about the ancient trade routes through Spiti.",
            timestamp: "7 hours ago",
            isMine: false,
        },
    ],
};