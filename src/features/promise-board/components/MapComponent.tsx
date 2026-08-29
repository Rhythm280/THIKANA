"use client";

import { useEffect } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { PromisePin } from "@/src/features/promise-board/types";
import type { MapBounds } from "@/src/lib/api/mappers/promiseMapper";
import { createStickyNoteIcon, MAP_CENTER, MAP_ZOOM } from "@/src/features/promise-board/utils/mapIcons";
import { MapErrorBoundary } from "@/src/features/promise-board/components/MapErrorBoundary";
import { MapFallback } from "@/src/features/promise-board/components/MapFallback";
import { MapZoomControls } from "@/src/features/promise-board/components/MapZoomControls";

interface MapFocusProps {
    pins: PromisePin[];
    selectedPinId: string | null | undefined;
}

function MapBoundsReporter({ onBoundsChange }: { onBoundsChange?: (bounds: MapBounds) => void }) {
    const map = useMap();

    const reportBounds = () => {
        if (!onBoundsChange) return;
        const bounds = map.getBounds();
        onBoundsChange({
            north: bounds.getNorth(),
            south: bounds.getSouth(),
            east: bounds.getEast(),
            west: bounds.getWest(),
        });
    };

    useEffect(() => {
        reportBounds();
    }, [map, onBoundsChange]);

    useMapEvents({
        moveend: reportBounds,
        zoomend: reportBounds,
    });

    return null;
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

interface MapComponentInnerProps {
    pins: PromisePin[];
    selectedPinId?: string | null;
    onSelectPin?: (pinId: string) => void;
    onBoundsChange?: (bounds: MapBounds) => void;
}

function MapComponentInner({ pins, selectedPinId, onSelectPin, onBoundsChange }: MapComponentInnerProps) {
    // Add keyboard event listener to the map container for marker navigation
    useEffect(() => {
        const mapContainer = document.querySelector(".leaflet-container");
        if (mapContainer) {
            const handleKeyDown = (e: KeyboardEvent) => {
                // Allow Escape to close modals, etc.
                if (e.key === "Escape") {
                    // Could trigger close of detail modal
                }
            };
            mapContainer.addEventListener("keydown", handleKeyDown as EventListener);
            return () => mapContainer.removeEventListener("keydown", handleKeyDown as EventListener);
        }
    }, []);

    const markers = pins.map((pin) => {
        const isSelected = pin.id === selectedPinId;
        return (
            <Marker
                key={pin.id}
                position={[pin.latitude, pin.longitude] as [number, number]}
                icon={createStickyNoteIcon(pin, isSelected)}
                eventHandlers={{
                    click: () => onSelectPin?.(pin.id),
                }}
            />
        );
    });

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
            <MapBoundsReporter onBoundsChange={onBoundsChange} />
            <MapZoomControls position="topright" />
            {markers}
        </MapContainer>
    );
}

export interface MapComponentProps {
    pins: PromisePin[];
    selectedPinId?: string | null;
    onSelectPin?: (pinId: string) => void;
    onBoundsChange?: (bounds: MapBounds) => void;
}

export function MapComponent({ pins, selectedPinId, onSelectPin, onBoundsChange }: MapComponentProps) {
    return (
        <MapErrorBoundary
            fallback={<MapFallback variant="error" message="The map encountered an error. Your promises are still safe." />}
        >
            <MapComponentInner
                pins={pins}
                selectedPinId={selectedPinId}
                onSelectPin={onSelectPin}
                onBoundsChange={onBoundsChange}
            />
        </MapErrorBoundary>
    );
}