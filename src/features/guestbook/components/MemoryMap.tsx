"use client";

import { useEffect, useMemo, useRef } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { cn } from "@/src/lib/utils";
import type { Memory } from "@/src/features/guestbook/types";
import { MapErrorBoundary } from "@/src/features/promise-board/components/MapErrorBoundary";
import { MapFallback } from "@/src/features/promise-board/components/MapFallback";

interface MapFocusControllerProps {
    memories: Memory[];
    activeMemoryId: string | null;
}

function MapFocusController({ memories, activeMemoryId }: MapFocusControllerProps) {
    const map = useMap();

    useEffect(() => {
        if (!activeMemoryId) return;

        const memory = memories.find((m) => m.id === activeMemoryId);
        if (!memory) return;

        map.flyTo([memory.coordinates.latitude, memory.coordinates.longitude], 9, {
            duration: 1,
            easeLinearity: 0.25,
        });
    }, [map, memories, activeMemoryId]);

    return null;
}

interface MemoryMapProps {
    memories: Memory[];
    activeMemoryId: string | null;
    onMemoryClick: (memoryId: string) => void;
}

function MemoryMapInner({ memories, activeMemoryId, onMemoryClick }: MemoryMapProps) {
    const mapRef = useRef<L.Map | null>(null);

    useEffect(() => {
        if (mapRef.current) {
            mapRef.current.invalidateSize();
        }
    }, [memories]);

    const bounds = useMemo(() => {
        if (memories.length === 0) return null;
        const coords = memories.map((m) => [m.coordinates.latitude, m.coordinates.longitude] as [number, number]);
        return coords as [number, number][];
    }, [memories]);

    const defaultCenter = useMemo(() => {
        if (memories.length === 0) return [32.0, 78.0] as [number, number];
        const first = memories[0];
        return [first.coordinates.latitude, first.coordinates.longitude] as [number, number];
    }, [memories]);

    const defaultZoom = memories.length > 1 ? 7 : 9;

    return (
        <MapContainer
            ref={mapRef}
            center={defaultCenter}
            zoom={defaultZoom}
            className="h-full w-full rounded-[1.5rem]"
            zoomControl={false}
            scrollWheelZoom={true}
            maxBounds={bounds ? [[26, 70], [36, 85]] : undefined}
            maxBoundsViscosity={0.9}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            />
            <MapFocusController memories={memories} activeMemoryId={activeMemoryId} />
            {memories.map((memory) => {
                const isActive = memory.id === activeMemoryId;
                return (
                    <CircleMarker
                        key={memory.id}
                        center={[memory.coordinates.latitude, memory.coordinates.longitude]}
                        radius={isActive ? 14 : 10}
                        pathOptions={{
                            color: isActive ? "#C85A32" : "#2C3E2D",
                            fillColor: isActive ? "#C85A32" : "#F4F1EA",
                            fillOpacity: isActive ? 0.9 : 0.7,
                            weight: isActive ? 3 : 2,
                            opacity: 1,
                            className: cn(
                                "cursor-pointer transition-all duration-300",
                                isActive && "shadow-[0_0_15px_rgba(200,90,50,0.5)]",
                            ),
                        }}
                        eventHandlers={{
                            click: () => onMemoryClick(memory.id),
                        }}
                    >
                        <Popup
                            offset={[0, -12]}
                            autoClose={false}
                            closeOnClick={false}
                            className={cn(
                                "leaflet-custom-popup",
                                isActive && "leaflet-popup-active",
                            )}
                        >
                            <div className="p-2 min-w-[160px]">
                                <p className="font-serif text-sm font-semibold text-[#2E241B]">{memory.location}</p>
                                <p className="text-[11px] text-[#3E2723]/60 mt-0.5">Shared with {memory.traveler}</p>
                                <p className="text-[10px] text-[#C85A32] font-medium mt-1">{memory.isActiveProximity ? "● Nearby now" : `${memory.pathsCrossed} paths crossed`}</p>
                            </div>
                        </Popup>
                    </CircleMarker>
                );
            })}
        </MapContainer>
    );
}

interface MemoryMapProps {
    memories: Memory[];
    activeMemoryId: string | null;
    onMemoryClick: (memoryId: string) => void;
}

export function MemoryMap({ memories, activeMemoryId, onMemoryClick }: MemoryMapProps) {
    return (
        <MapErrorBoundary
            fallback={<MapFallback variant="error" message="The memory map couldn't load. Your memories are still safe." />}
        >
            <MemoryMapInner memories={memories} activeMemoryId={activeMemoryId} onMemoryClick={onMemoryClick} />
        </MapErrorBoundary>
    );
}