"use client";

import "leaflet/dist/leaflet.css";
import { divIcon, type LatLngExpression } from "leaflet";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import type { PromisePin } from "@/src/data/musafir";

/* ── Constants ──────────────────────────────────────────── */

const MAP_CENTER: LatLngExpression = [28.5, 74.5];
const MAP_ZOOM = 6;

/* ── Category Styling ───────────────────────────────────── */

interface CategoryStyle {
    accent: string;
    bg: string;
    label: string;
    emoji: string;
}

const CATEGORY_STYLES: Record<string, CategoryStyle> = {
    tip: { accent: "#2C3E2D", bg: "#E8F0E8", label: "Tip", emoji: "🧭" },
    warning: { accent: "#C85A32", bg: "#FDEEE5", label: "Warning", emoji: "⚠️" },
    note: { accent: "#FFB300", bg: "#FFF8E1", label: "Note", emoji: "📝" },
};

/* ── Deterministic rotation based on pin ID ─────────────── */

function getRotation(id: string): number {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
        hash = (hash * 31 + id.charCodeAt(i)) | 0;
    }
    return ((hash % 7) - 3); // Range: -3 to +3 degrees
}

/* ── Sticky Note DivIcon Factory ────────────────────────── */

function createStickyNoteIcon(pin: PromisePin, isSelected: boolean): ReturnType<typeof divIcon> {
    const style = CATEGORY_STYLES[pin.category] ?? CATEGORY_STYLES.note;
    const rotation = getRotation(pin.id);
    const truncated = pin.description.length > 55 ? `${pin.description.slice(0, 55)}…` : pin.description;

    const html = `
        <div
            class="sticky-note-marker ${isSelected ? "selected" : ""}"
            style="
                transform: rotate(${rotation}deg);
                width: 180px;
                padding: 0;
                position: relative;
            "
        >
            <!-- Tape strip at top -->
            <div style="
                width: 40px;
                height: 10px;
                background: rgba(200, 180, 140, 0.6);
                margin: 0 auto -5px auto;
                border-radius: 1px;
                position: relative;
                z-index: 2;
            "></div>

            <!-- Note body -->
            <div style="
                background: ${style.bg};
                border-left: 3px solid ${style.accent};
                border-radius: 4px 4px 6px 6px;
                padding: 10px 12px 10px 12px;
                font-family: inherit;
                position: relative;
            ">
                <!-- Category badge -->
                <div style="
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    margin-bottom: 5px;
                ">
                    <span style="font-size: 11px;">${style.emoji}</span>
                    <span style="
                        font-size: 9px;
                        text-transform: uppercase;
                        letter-spacing: 0.1em;
                        color: ${style.accent};
                        font-weight: 600;
                    ">${style.label}</span>
                </div>

                <!-- Title -->
                <div style="
                    font-size: 12px;
                    font-weight: 600;
                    color: #2E241B;
                    line-height: 1.3;
                    margin-bottom: 4px;
                ">${pin.title}</div>

                <!-- Preview text -->
                <div style="
                    font-size: 10.5px;
                    color: rgba(46, 36, 27, 0.65);
                    line-height: 1.45;
                ">${truncated}</div>

                <!-- Location -->
                <div style="
                    font-size: 9px;
                    color: rgba(46, 36, 27, 0.45);
                    margin-top: 6px;
                    text-transform: uppercase;
                    letter-spacing: 0.08em;
                ">📍 ${pin.location}</div>
            </div>
        </div>
    `;

    return divIcon({
        html,
        className: "bg-transparent border-none",
        iconSize: [180, 140],
        iconAnchor: [90, 140],
    });
}

/* ── Map Focus Controller ───────────────────────────────── */

interface MapFocusProps {
    pins: PromisePin[];
    selectedPinId: string | null | undefined;
}

function MapFocus({ pins, selectedPinId }: MapFocusProps) {
    const map = useMap();

    useEffect(() => {
        if (!selectedPinId) return;

        const pin = pins.find((p) => p.id === selectedPinId);
        if (!pin) return;

        map.flyTo([pin.latitude, pin.longitude], 10, { duration: 0.8 });
    }, [map, pins, selectedPinId]);

    return null;
}

/* ── Map Component ──────────────────────────────────────── */

export interface MapComponentProps {
    pins: PromisePin[];
    selectedPinId?: string | null;
    onSelectPin?: (pinId: string) => void;
}

export function MapComponent({ pins, selectedPinId, onSelectPin }: MapComponentProps) {
    const markers = useMemo(() => {
        return pins.map((pin) => {
            const isSelected = pin.id === selectedPinId;
            return (
                <Marker
                    key={pin.id}
                    position={[pin.latitude, pin.longitude]}
                    icon={createStickyNoteIcon(pin, isSelected)}
                    eventHandlers={{
                        click: () => onSelectPin?.(pin.id),
                    }}
                />
            );
        });
    }, [pins, selectedPinId, onSelectPin]);

    return (
        <MapContainer
            center={MAP_CENTER}
            zoom={MAP_ZOOM}
            className="z-0 h-full w-full"
            scrollWheelZoom
            zoomControl={false}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            />
            <MapFocus pins={pins} selectedPinId={selectedPinId} />
            {markers}
        </MapContainer>
    );
}
