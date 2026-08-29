import assert from "node:assert/strict";
import test from "node:test";

import type { ApiExperienceDto } from "@/src/lib/api/dto/experience";
import { mapExperienceDtoToChronicle } from "@/src/lib/api/mappers/experienceMapper";

const sampleDto: ApiExperienceDto = {
    id: "00000000-0000-4000-8000-000000000101",
    title: "First light over the salt flats",
    location: "Sambhar Lake, Rajasthan",
    coordinates: "26.92°N 75.21°E",
    excerpt: "The dawn painted the shore.",
    content: ["Paragraph one."],
    author: {
        id: "00000000-0000-4000-8000-000000000010",
        name: "Asha Vale",
        role: "Night Market Archivist",
        location: "Spiti Valley",
        avatar_url: "https://example.com/avatar.jpg",
        journeys: 14,
        places: 27,
        paths: 118,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
    },
    read_time: "6 min read",
    image_url: "https://example.com/image.jpg",
    tags: ["Dawn"],
    upvotes: 84,
    bookmarked: true,
    created_at: "2026-01-01T00:00:00Z",
};

test("mapExperienceDtoToChronicle maps snake_case API fields to domain model", () => {
    const chronicle = mapExperienceDtoToChronicle(sampleDto);

    assert.equal(chronicle.id, sampleDto.id);
    assert.equal(chronicle.readTime, "6 min read");
    assert.equal(chronicle.image, "https://example.com/image.jpg");
    assert.equal(chronicle.author.avatar, "https://example.com/avatar.jpg");
    assert.equal(chronicle.author.paths, 118);
});

test("mapExperienceDtoToChronicle preserves coordinates label", () => {
    const chronicle = mapExperienceDtoToChronicle(sampleDto);
    assert.equal(chronicle.coordinates, "26.92°N 75.21°E");
});
