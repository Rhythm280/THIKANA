import assert from "node:assert/strict";
import test from "node:test";

import type { ApiPromiseDto } from "@/src/lib/api/dto/promise";
import { formatRelativeTime } from "@/src/lib/api/mappers/formatRelativeTime";
import {
    mapCreatePinToApiRequest,
    mapPromiseDtoToPin,
    serializeBounds,
} from "@/src/lib/api/mappers/promiseMapper";

const sampleDto: ApiPromiseDto = {
    id: "00000000-0000-4000-8000-000000000201",
    title: "Silence at Sambhar",
    category: "tip",
    latitude: 26.9038,
    longitude: 75.1876,
    description: "The silence at Sambhar Lake is deafening.",
    location: "Sambhar Lake, Rajasthan",
    author: "Asha V.",
    created_at: "2026-01-01T00:00:00Z",
};

test("mapPromiseDtoToPin maps API fields to domain model", () => {
    const pin = mapPromiseDtoToPin(sampleDto);
    assert.equal(pin.id, sampleDto.id);
    assert.equal(pin.title, "Silence at Sambhar");
    assert.equal(pin.latitude, 26.9038);
    assert.equal(typeof pin.createdAt, "string");
    assert.match(pin.createdAt, /ago|Just now/);
});

test("mapCreatePinToApiRequest strips client-only fields", () => {
    const request = mapCreatePinToApiRequest({
        title: "Test",
        location: "Spiti Valley, Himachal",
        category: "note",
        description: "Hello",
        latitude: 1,
        longitude: 2,
        author: "ignored",
    });
    assert.deepEqual(request, {
        title: "Test",
        location: "Spiti Valley, Himachal",
        category: "note",
        description: "Hello",
    });
});

test("serializeBounds formats north,south,east,west", () => {
    assert.equal(
        serializeBounds({ north: 28, south: 26, east: 76, west: 74 }),
        "28,26,76,74",
    );
});

test("formatRelativeTime returns Just now for recent timestamps", () => {
    const now = new Date("2026-01-01T00:00:05Z");
    assert.equal(formatRelativeTime("2026-01-01T00:00:00Z", now), "Just now");
});
