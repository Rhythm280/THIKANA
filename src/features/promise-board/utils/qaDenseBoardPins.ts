import type { PromisePin, PinCategory } from "@/src/types";

const DENSE_LOCATION = "Spiti Valley, Himachal";
const DENSE_LAT = 32.2461;
const DENSE_LNG = 78.0349;

const QA_AUTHORS = [
    "Asha V.",
    "Dev K.",
    "Mira S.",
    "Rohan P.",
    "Leela N.",
    "Arjun T.",
    "Priya M.",
    "Noah W.",
    "Sana R.",
    "Vikram J.",
    "Elena C.",
    "Kai O.",
];

const QA_DESCRIPTIONS: { text: string; category: PinCategory }[] = [
    { text: "Carry water.", category: "tip" },
    {
        text: "The chai stall past the bridge opens at dawn — best view of the valley from their bench.",
        category: "tip",
    },
    {
        text: "Roads wash out after rain. The northern pass detour adds two hours but the scenery is worth every second of it.",
        category: "note",
    },
    { text: "Watch your step near the western wall at dusk.", category: "warning" },
    {
        text: "Silence here is deafening. Perfect for stargazing if you can handle the cold.",
        category: "tip",
    },
    {
        text: "Left my heart in the ruins below the monastery. Come back in autumn when the poplars turn gold.",
        category: "note",
    },
    { text: "No signal past the ridge.", category: "warning" },
    {
        text: "Ask for the homestay with the blue door — warm blankets and barley tea included.",
        category: "tip",
    },
    {
        text: "The prayer flags snap loud in the wind at night. Bring earplugs if you are a light sleeper.",
        category: "note",
    },
    { text: "Fuel up before Kaza.", category: "warning" },
    {
        text: "Met a shepherd who knows every shortcut. Look for the red cap near the river bend.",
        category: "tip",
    },
    {
        text: "Snow can close the pass without warning. Check conditions daily and never travel alone after dark on these roads.",
        category: "warning",
    },
];

/**
 * Development-only QA helper: adds ~12 pins at Spiti Valley for dense-board browser testing.
 * Visit /promise?qa=dense in development.
 */
export function augmentDenseBoardPins(pins: PromisePin[]): PromisePin[] {
    const existingAtLocation = pins.filter((pin) => pin.location === DENSE_LOCATION);
    const needed = Math.max(0, 12 - existingAtLocation.length);

    if (needed === 0) {
        return pins;
    }

    const extras: PromisePin[] = Array.from({ length: needed }, (_, index) => {
        const sample = QA_DESCRIPTIONS[index % QA_DESCRIPTIONS.length];
        return {
            id: `qa-dense-${index + 1}`,
            title: `QA note ${index + 1}`,
            category: sample.category,
            latitude: DENSE_LAT + index * 0.0003,
            longitude: DENSE_LNG + index * 0.0002,
            description: sample.text,
            location: DENSE_LOCATION,
            author: QA_AUTHORS[index % QA_AUTHORS.length],
            createdAt: `${index + 1}d ago`,
        };
    });

    return [...pins, ...extras];
}

export function resolveQaPins(pins: PromisePin[], qaMode?: string): PromisePin[] {
    if (process.env.NODE_ENV !== "development" || qaMode !== "dense") {
        return pins;
    }
    return augmentDenseBoardPins(pins);
}
