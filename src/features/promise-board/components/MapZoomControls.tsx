"use client";

import { useMap } from "react-leaflet";
import { useEffect } from "react";
import { cn } from "@/src/lib/utils";

interface MapZoomControlsProps {
    position?: "topleft" | "topright" | "bottomleft" | "bottomright";
    className?: string;
}

export function MapZoomControls({ position = "topright", className }: MapZoomControlsProps) {
    const map = useMap();

    useEffect(() => {
        const container = document.createElement("div");
        container.className = cn("leaflet-control-zoom leaflet-bar leaflet-control leaflet-control-zoom-custom", className);
        container.style.position = "absolute";
        container.style[position.split("").includes("t") ? "top" : "bottom"] = "1rem";
        container.style[position.split("").includes("l") ? "left" : "right"] = "1rem";

        const zoomIn = document.createElement("a");
        zoomIn.href = "#";
        zoomIn.textContent = "+";
        zoomIn.setAttribute("aria-label", "Zoom in");
        zoomIn.setAttribute("role", "button");
        zoomIn.addEventListener("click", (e) => {
            e.preventDefault();
            map.zoomIn();
        });
        zoomIn.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                map.zoomIn();
            }
        });

        const zoomOut = document.createElement("a");
        zoomOut.href = "#";
        zoomOut.textContent = "−";
        zoomOut.setAttribute("aria-label", "Zoom out");
        zoomOut.setAttribute("role", "button");
        zoomOut.addEventListener("click", (e) => {
            e.preventDefault();
            map.zoomOut();
        });
        zoomOut.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                map.zoomOut();
            }
        });

        container.appendChild(zoomIn);
        container.appendChild(zoomOut);
        map.getContainer().appendChild(container);

        return () => {
            map.getContainer().removeChild(container);
        };
    }, [map, position, className]);

    return null;
}