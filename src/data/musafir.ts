export type PinCategory = "tip" | "warning" | "note";

export interface Traveler {
    id: string;
    name: string;
    role: string;
    location: string;
    avatar: string;
    journeys: number;
    places: number;
    paths: number;
}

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

export interface SharedMemory {
    id: string;
    traveler: string;
    place: string;
    note: string;
    image: string;
    pathsCrossed: number;
    createdAt: string;
}

export const travelerProfile: Traveler = {
    id: "traveler-1",
    name: "Asha Vale",
    role: "Night Market Archivist",
    location: "Spiti Valley",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
    journeys: 14,
    places: 27,
    paths: 118,
};

export const chronicles: Chronicle[] = [
    {
        id: "c-1",
        title: "First light over the salt flats",
        location: "Sambhar Lake, Rajasthan",
        coordinates: "26.92°N 75.21°E",
        excerpt:
            "The dawn painted the shore in copper and rose. Every ember of the horizon seemed to be whispering a story.",
        content: [
            "We woke before the sun and followed the rim of the lake as the mist lifted like a veil. A caravan of camels moved in slow procession toward the salt pans, their shadows stretching across the white plain.",
            "The air was dry, but the silence felt generous. At the edge of the water, old fishermen were already folding their nets with a patience that made the whole hour feel ceremonial.",
            "By the time the sun touched the horizon, the world had changed hue. We sat with chai and watched a line of birds stitch the sky together. It felt like the landscape had decided to tell us a story in pieces.",
        ],
        author: travelerProfile,
        readTime: "6 min read",
        image:
            "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
        tags: ["Dawn", "Stillness", "Salt Flats"],
        upvotes: 84,
        bookmarked: true,
    },
    {
        id: "c-2",
        title: "A porch in the pine fog",
        location: "Spiti Valley, Himachal",
        coordinates: "32.25°N 78.03°E",
        excerpt:
            "At the edge of the village, a narrow porch held the afternoon like a lantern. Everything softened beyond it.",
        content: [
            "The road to the village bent around a cliff and then disappeared into the blue haze. A thread of prayer flags lifted over the terrace, then settled again as if the wind had paused to listen.",
            "Inside the homestay, the host served barley tea and a bowl of warm noodles. The hallway smelled of pine smoke and wool. That evening, the town lit up only in fragments, like a constellation dropped into the dark.",
            "By nightfall, the stars felt close enough to touch. We stayed awake longer than we meant to, listening to the hush of snowmelt and the distant ring of bells.",
        ],
        author: travelerProfile,
        readTime: "5 min read",
        image:
            "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80",
        tags: ["High Altitude", "Homestay", "Stars"],
        upvotes: 62,
        bookmarked: false,
    },
];

export const promisePins: PromisePin[] = [
    {
        id: "p-1",
        title: "Silence at Sambhar",
        category: "tip",
        latitude: 26.9038,
        longitude: 75.1876,
        description:
            "The silence at Sambhar Lake is deafening. An absolute haven for astrophotography. Keep wandering.",
        location: "Sambhar Lake, Rajasthan",
        author: "Asha V.",
        createdAt: "2 days ago",
    },
    {
        id: "p-2",
        title: "Heart left in Kuldhara",
        category: "warning",
        latitude: 26.8744,
        longitude: 70.7894,
        description:
            "Left a piece of my heart in the ruins. Watch your step near the western walls at dusk.",
        location: "Kuldhara Ruins, Jaisalmer",
        author: "Dev K.",
        createdAt: "5 days ago",
    },
    {
        id: "p-3",
        title: "Northern pass detour",
        category: "note",
        latitude: 32.2461,
        longitude: 78.0349,
        description:
            "The roads are washed out, but the detour through the northern pass is worth every second.",
        location: "Spiti Valley, Himachal",
        author: "Mira S.",
        createdAt: "1 week ago",
    },
];

export const sharedMemories: SharedMemory[] = [
    {
        id: "m-1",
        traveler: "Mira",
        place: "The tea house at Nako",
        note: "We traded sketches over buttered bread and watched snow settle on the fields.",
        image:
            "https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=900&q=80",
        pathsCrossed: 8,
        createdAt: "3 days ago",
    },
    {
        id: "m-2",
        traveler: "Rohan",
        place: "The lakeside trail near Tso Moriri",
        note: "We walked until the sun dropped behind the hills and found a quiet place to listen.",
        image:
            "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
        pathsCrossed: 11,
        createdAt: "1 week ago",
    },
];
