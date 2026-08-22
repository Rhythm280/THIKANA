export interface Coordinates {
    latitude: number;
    longitude: number;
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

export const guestbookMemories: Memory[] = [
    {
        id: "m-1",
        image: "https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=1200&q=80",
        imageAlt: "Tea house at Nako with snow-covered fields and mountains in background",
        location: "The tea house at Nako",
        traveler: "Mira",
        travelerRole: "Sketch Artist",
        story: "We traded sketches over buttered bread and watched snow settle on the fields. The silence between us was comfortable — the kind that only comes after years of crossing paths.",
        timestamp: "3 days ago",
        pathsCrossed: 8,
        coordinates: { latitude: 31.5667, longitude: 78.7667 },
        isActiveProximity: true,
    },
    {
        id: "m-2",
        image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
        imageAlt: "Lakeside trail near Tso Moriri with mountains reflected in still water at sunset",
        location: "The lakeside trail near Tso Moriri",
        traveler: "Rohan",
        travelerRole: "Bird Watcher",
        story: "We walked until the sun dropped behind the hills and found a quiet place to listen. The lake held the mountains like a mirror. We didn't speak much — just existed in that moment.",
        timestamp: "1 week ago",
        pathsCrossed: 11,
        coordinates: { latitude: 32.8700, longitude: 78.2800 },
        isActiveProximity: false,
    },
    {
        id: "m-3",
        image: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80",
        imageAlt: "Hidden valley path with ancient stone markers leading to a remote village",
        location: "The hidden valley near Langza",
        traveler: "Priya",
        travelerRole: "Fossil Collector",
        story: "The path wasn't on any map. We followed fossil markers through the valley until a village appeared from the mist. They welcomed us with yak butter tea and stories of the ancient sea.",
        timestamp: "2 weeks ago",
        pathsCrossed: 5,
        coordinates: { latitude: 32.3500, longitude: 78.1000 },
        isActiveProximity: false,
    },
    {
        id: "m-4",
        image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80",
        imageAlt: "Mountain pass at dawn with prayer flags fluttering against golden light",
        location: "Kunzum Pass at first light",
        traveler: "Arjun",
        travelerRole: "Pilgrim Photographer",
        story: "We reached the pass before dawn. The prayer flags caught the first light like stained glass. Arjun said the mountains remember every footstep. I think they remember the pauses too.",
        timestamp: "3 weeks ago",
        pathsCrossed: 3,
        coordinates: { latitude: 32.4000, longitude: 77.6500 },
    },
];

export const profileFeedMemories: Memory[] = guestbookMemories.slice(0, 2);