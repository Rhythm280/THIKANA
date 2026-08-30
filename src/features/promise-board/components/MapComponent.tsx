"use client";

import { useEffect, useCallback } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { PromiseBoardLocation } from "@/src/features/promise-board/utils/groupPromisesByLocation";
import type { MapBounds } from "@/src/lib/api/mappers/promiseMapper";
import { createBoardMarkerIcon, MAP_CENTER, MAP_ZOOM } from "@/src/features/promise-board/utils/mapIcons";
import { MapErrorBoundary } from "@/src/features/promise-board/components/MapErrorBoundary";
import { MapFallback } from "@/src/features/promise-board/components/MapFallback";
import { MapZoomControls } from "@/src/features/promise-board/components/MapZoomControls";

function MapBoundsReporter({ onBoundsChange }: { onBoundsChange?: (bounds: MapBounds) => void }) {
    const map = useMap();

    const reportBounds = useCallback(() => {
        if (!onBoundsChange) return;
        const bounds = map.getBounds();
        onBoundsChange({
            north: bounds.getNorth(),
            south: bounds.getSouth(),
            east: bounds.getEast(),
            west: bounds.getWest(),
        });
    }, [map, onBoundsChange]);

    useEffect(() => {
        reportBounds();
    }, [reportBounds]);

    useMapEvents({
        moveend: reportBounds,
        zoomend: reportBounds,
    });

    return null;
}

interface MapComponentInnerProps {
    boards: PromiseBoardLocation[];
    selectedBoardKey?: string | null;
    onSelectBoard?: (boardKey: string) => void;
    onBoundsChange?: (bounds: MapBounds) => void;
}

function MapComponentInner({
    boards,
    selectedBoardKey,
    onSelectBoard,
    onBoundsChange,
}: MapComponentInnerProps) {
    const markers = boards.map((board) => {
        const isSelected = board.key === selectedBoardKey;
        return (
            <Marker
                key={board.key}
                position={[board.latitude, board.longitude] as [number, number]}
                icon={createBoardMarkerIcon(board, isSelected)}
                eventHandlers={{
                    click: () => onSelectBoard?.(board.key),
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
            <MapBoundsReporter onBoundsChange={onBoundsChange} />
            <MapZoomControls position="topright" />
            {markers}
        </MapContainer>
    );
}

export interface MapComponentProps {
    boards: PromiseBoardLocation[];
    selectedBoardKey?: string | null;
    onSelectBoard?: (boardKey: string) => void;
    onBoundsChange?: (bounds: MapBounds) => void;
}

export function MapComponent({
    boards,
    selectedBoardKey,
    onSelectBoard,
    onBoundsChange,
}: MapComponentProps) {
    return (
        <MapErrorBoundary
            fallback={<MapFallback variant="error" message="The map encountered an error. Your promises are still safe." />}
        >
            <MapComponentInner
                boards={boards}
                selectedBoardKey={selectedBoardKey}
                onSelectBoard={onSelectBoard}
                onBoundsChange={onBoundsChange}
            />
        </MapErrorBoundary>
    );
}
