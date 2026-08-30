"use client";

import { useSyncExternalStore } from "react";

function subscribe() {
    return () => {};
}

function getClientSnapshot() {
    return true;
}

function getServerSnapshot() {
    return false;
}

/** True after hydration; safe gate for document.body portals without setState-in-effect. */
export function useClientMounted(): boolean {
    return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
