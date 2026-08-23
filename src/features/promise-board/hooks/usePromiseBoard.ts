"use client";

import { useState, useMemo, useCallback } from "react";
import { promiseService } from "@/src/lib/services";
import type { PromisePin, PinCategory } from "@/src/types";
import { geocodeLocation, getFallbackCoordinates, GeocoderError } from "@/src/features/promise-board/services/geocoder";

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
    const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [pins, setPins] = useState<PromisePin[]>(initialPins);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [geocodeError, setGeocodeError] = useState<string | null>(null);

    const [draft, setDraftState] = useState<CreatePinDraft>({
        title: "",
        location: "",
        category: "tip",
        description: "",
    });

    const visiblePins = useMemo(() => {
        return pins.filter((pin) => filter === "all" || pin.category === filter);
    }, [filter, pins]);

    const selectedPin = useMemo(() => {
        return pins.find((pin) => pin.id === selectedPinId) ?? null;
    }, [pins, selectedPinId]);

    const setDraft = useCallback((field: keyof CreatePinDraft, value: string) => {
        setDraftState((prev) => ({ ...prev, [field]: value }));
    }, []);

    const handleRemovePin = useCallback(async (pinId: string) => {
        await promiseService.deletePin(pinId);
        setPins((current) => current.filter((pin) => pin.id !== pinId));
        if (selectedPinId === pinId) setSelectedPinId(null);
    }, [selectedPinId]);

    const handleSubmit = useCallback(async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!draft.title.trim() || !draft.location.trim() || !draft.description.trim()) return;

        setIsSubmitting(true);
        setGeocodeError(null);

        try {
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

            await promiseService.createPin(newPin);
            setPins((current) => [newPin, ...current]);
            setSelectedPinId(newPin.id);
            setDraftState({ title: "", location: "", category: "tip", description: "" });
            setShowForm(false);
        } catch (error) {
            if (error instanceof GeocoderError) {
                setGeocodeError(error.message);
            } else {
                setGeocodeError("Failed to find location. Please try again.");
            }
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
            await promiseService.createPin(newPin);
            setPins((current) => [newPin, ...current]);
            setSelectedPinId(newPin.id);
            setDraftState({ title: "", location: "", category: "tip", description: "" });
            setShowForm(false);
        } finally {
            setIsSubmitting(false);
        }
    }, [draft, pins.length]);

    return {
        pins,
        filter,
        setFilter,
        selectedPinId,
        setSelectedPinId,
        visiblePins,
        selectedPin,
        isSubmitting,
        geocodeError,
        draft,
        setDraft,
        showForm,
        setShowForm,
        handleSubmit,
        handleRemovePin,
    };
}