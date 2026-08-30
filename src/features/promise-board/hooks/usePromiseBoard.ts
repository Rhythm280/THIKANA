"use client";

import { useState, useMemo, useCallback, useRef } from "react";
import { promiseService } from "@/src/lib/services";
import { GeocoderError, geocodeLocation } from "@/src/lib/services/geocodeService";
import { isApiDataSource } from "@/src/lib/config/dataSource";
import type { MapBounds } from "@/src/lib/api/mappers/promiseMapper";
import { getFallbackCoordinates } from "@/src/features/promise-board/services/geocoder";
import {
    groupPromisesByLocation,
    type PromiseBoardLocation,
} from "@/src/features/promise-board/utils/groupPromisesByLocation";
import type { PromisePin, PinCategory } from "@/src/types";
import { ApiError } from "@/src/lib/api/client";

type Filter = "all" | PinCategory;

interface CreatePinDraft {
    title: string;
    location: string;
    category: PinCategory;
    description: string;
}

interface UsePromiseBoardProps {
    initialPins: PromisePin[];
}

export function usePromiseBoard({ initialPins }: UsePromiseBoardProps) {
    const [filter, setFilter] = useState<Filter>("all");
    const [selectedBoardKey, setSelectedBoardKey] = useState<string | null>(null);
    const [expandedPinId, setExpandedPinId] = useState<string | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [pins, setPins] = useState<PromisePin[]>(initialPins);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [geocodeError, setGeocodeError] = useState<string | null>(null);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const apiMode = isApiDataSource();
    const lastTriggerRef = useRef<HTMLElement | null>(null);

    const [draft, setDraftState] = useState<CreatePinDraft>({
        title: "",
        location: "",
        category: "tip",
        description: "",
    });

    const visiblePins = useMemo(() => {
        return pins.filter((pin) => filter === "all" || pin.category === filter);
    }, [filter, pins]);

    const locationBoards = useMemo(() => {
        return groupPromisesByLocation(visiblePins);
    }, [visiblePins]);

    const selectedBoard = useMemo(() => {
        return locationBoards.find((board) => board.key === selectedBoardKey) ?? null;
    }, [locationBoards, selectedBoardKey]);

    const expandedPin = useMemo(() => {
        if (!expandedPinId) return null;
        return pins.find((pin) => pin.id === expandedPinId) ?? null;
    }, [pins, expandedPinId]);

    const setDraft = useCallback((field: keyof CreatePinDraft, value: string) => {
        setDraftState((prev) => ({ ...prev, [field]: value }));
    }, []);

    const openBoard = useCallback((boardKey: string, trigger?: HTMLElement | null) => {
        lastTriggerRef.current = trigger ?? (document.activeElement as HTMLElement);
        setSelectedBoardKey(boardKey);
        setExpandedPinId(null);
    }, []);

    const closeBoard = useCallback(() => {
        setSelectedBoardKey(null);
        setExpandedPinId(null);
    }, []);

    const selectPin = useCallback((pinId: string) => {
        setExpandedPinId(pinId);
    }, []);

    const closeExpandedPin = useCallback(() => {
        setExpandedPinId(null);
    }, []);

    const openCreateForm = useCallback((location?: string) => {
        if (location) {
            setDraftState((prev) => ({ ...prev, location }));
        }
        setShowForm(true);
    }, []);

    const closeCreateForm = useCallback(() => {
        setShowForm(false);
    }, []);

    const refreshPinsForBounds = useCallback(async (bounds: MapBounds) => {
        if (!apiMode) {
            return;
        }
        try {
            const nextPins = await promiseService.getAllPins({ bounds });
            setPins(nextPins);
        } catch {
            // Keep the last successful pin set when bounds refresh fails.
        }
    }, [apiMode]);

    const handleRemovePin = useCallback(async (pinId: string) => {
        try {
            await promiseService.deletePin(pinId);
            setPins((current) => current.filter((pin) => pin.id !== pinId));
            if (expandedPinId === pinId) setExpandedPinId(null);
        } catch (error) {
            if (error instanceof ApiError && error.status === 401) {
                setSubmitError("Sign in is required to delete promises.");
            } else {
                setSubmitError("Unable to delete this promise right now.");
            }
        }
    }, [expandedPinId]);

    const handleSubmit = useCallback(async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!draft.title.trim() || !draft.location.trim() || !draft.description.trim()) return;

        setIsSubmitting(true);
        setGeocodeError(null);
        setSubmitError(null);

        const boardKeyForLocation = selectedBoardKey;

        try {
            if (apiMode) {
                const created = await promiseService.createPin({
                    title: draft.title.trim(),
                    category: draft.category,
                    description: draft.description.trim(),
                    location: draft.location.trim(),
                    latitude: 0,
                    longitude: 0,
                    author: "",
                });
                setPins((current) => [created, ...current]);
                if (!boardKeyForLocation) {
                    setExpandedPinId(created.id);
                }
                setDraftState({ title: "", location: "", category: "tip", description: "" });
                setShowForm(false);
                return;
            }

            const coords = await geocodeLocation(draft.location);
            const fallback = getFallbackCoordinates(pins.length);

            const newPin: PromisePin = {
                id: `pin-${Date.now()}`,
                title: draft.title.trim(),
                category: draft.category,
                latitude: coords?.latitude ?? fallback.latitude,
                longitude: coords?.longitude ?? fallback.longitude,
                description: draft.description.trim(),
                location: draft.location.trim(),
                author: "You",
                createdAt: "Just now",
            };

            const created = await promiseService.createPin(newPin);
            setPins((current) => [created, ...current]);

            if (!boardKeyForLocation) {
                setExpandedPinId(created.id);
            }

            setDraftState({ title: "", location: "", category: "tip", description: "" });
            setShowForm(false);
        } catch (error) {
            if (error instanceof GeocoderError) {
                setGeocodeError(error.message);
            } else if (error instanceof ApiError && error.status === 401) {
                setSubmitError("Sign in is required to leave a promise.");
            } else if (error instanceof ApiError) {
                setSubmitError(error.message);
            } else {
                setGeocodeError("Failed to find location. Please try again.");
            }

            if (!apiMode) {
                const fallback = getFallbackCoordinates(pins.length);
                const newPin: PromisePin = {
                    id: `pin-${Date.now()}`,
                    title: draft.title.trim(),
                    category: draft.category,
                    latitude: fallback.latitude,
                    longitude: fallback.longitude,
                    description: draft.description.trim(),
                    location: draft.location.trim(),
                    author: "You",
                    createdAt: "Just now",
                };
                const created = await promiseService.createPin(newPin);
                setPins((current) => [created, ...current]);

                if (!boardKeyForLocation) {
                    setExpandedPinId(created.id);
                }

                setDraftState({ title: "", location: "", category: "tip", description: "" });
                setShowForm(false);
            }
        } finally {
            setIsSubmitting(false);
        }
    }, [apiMode, draft, pins.length, selectedBoardKey]);

    return {
        pins,
        filter,
        setFilter,
        selectedBoardKey,
        selectedBoard,
        expandedPinId,
        expandedPin,
        locationBoards,
        visiblePins,
        isSubmitting,
        geocodeError,
        submitError,
        draft,
        setDraft,
        showForm,
        openBoard,
        closeBoard,
        selectPin,
        closeExpandedPin,
        openCreateForm,
        closeCreateForm,
        handleSubmit,
        handleRemovePin,
        refreshPinsForBounds,
        lastTriggerRef,
        apiMode,
    };
}

export type { PromiseBoardLocation };
