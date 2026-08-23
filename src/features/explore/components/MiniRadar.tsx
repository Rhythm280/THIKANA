"use client";

import { motion } from "framer-motion";
import type { Traveler } from "@/src/types";

interface RadarProps {
    travelers: Traveler[];
    activeTravelerId: string | null;
    onTravelerClick: (travelerId: string) => void;
}

function RadarSweep({ isActive }: { isActive: boolean }) {
    return (
        <motion.line
            x1={120}
            y1={120}
            x2={120}
            y2={12}
            stroke="#C85A32"
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.7}
            filter="drop-shadow(0 0 6px #C85A32)"
            animate={isActive ? { rotate: 360 } : undefined}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "50% 50%", transformBox: "view-box" }}
        />
    );
}

function TravelerBlip({ traveler, isActive, maxRadius, onClick }: { traveler: Traveler; isActive: boolean; maxRadius: number; onClick: () => void }) {
    // Better coordinate mapping - center around Kaza, Spiti Valley area
    if (!traveler.coordinates) {
        return null;
    }
    const dx = (traveler.coordinates.longitude - 78.03) * 3000;
    const dy = (traveler.coordinates.latitude - 32.25) * 3500;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const clampedDistance = Math.min(distance, maxRadius);
    const angle = Math.atan2(dx, -dy);
    
    const x = 120 + clampedDistance * Math.sin(angle);
    const y = 120 - clampedDistance * Math.cos(angle);

    return (
        <g onClick={onClick} style={{ cursor: "pointer" }}>
            {/* Outer pulse ring for active */}
            {isActive && (
                <motion.circle
                    cx={x}
                    cy={y}
                    r={14}
                    initial={{ r: 14 }}
                    fill="none"
                    stroke="#C85A32"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                    opacity={0.5}
                    animate={{ r: [14, 20], opacity: [0.5, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
                />
            )}
            
            {/* Main blip */}
            <motion.circle
                cx={x}
                cy={y}
                r={isActive ? 7 : 5}
                initial={{ r: isActive ? 7 : 5 }}
                fill={isActive ? "#C85A32" : "#2C3E2D"}
                stroke={isActive ? "#C85A32" : "#F4F1EA"}
                strokeWidth={isActive ? 2 : 1.5}
                filter={isActive ? "drop-shadow(0 0 6px #C85A32)" : "none"}
                onClick={onClick}
                whileHover={{ r: isActive ? 9 : 7 }}
                transition={{ duration: 0.15 }}
            />
            
            {/* Name label */}
            <text
                x={x}
                y={y - 14}
                textAnchor="middle"
                fontSize="8"
                fill="#2E241B"
                fontWeight={isActive ? 600 : 400}
                fontFamily="system-ui, sans-serif"
                pointerEvents="none"
                className="radar-label"
            >
                {traveler.name}
            </text>
        </g>
    );
}

function RadarGrid({ maxRadius }: { maxRadius: number }) {
    const rings = [maxRadius * 0.25, maxRadius * 0.5, maxRadius * 0.75, maxRadius];
    const angles = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

    return (
        <g>
            {/* Concentric rings */}
            {rings.map((r, i) => (
                <circle
                    key={`ring-${i}`}
                    cx={120}
                    cy={120}
                    r={r}
                    fill="none"
                    stroke="#C85A32"
                    strokeWidth={0.5}
                    strokeDasharray="3 6"
                    opacity={0.12 + i * 0.06}
                />
            ))}
            
            {/* Cardinal direction lines */}
            {angles.map((a, i) => (
                <line
                    key={`angle-${i}`}
                    x1={120}
                    y1={120}
                    x2={120 + maxRadius * Math.sin(a * Math.PI / 180)}
                    y2={120 - maxRadius * Math.cos(a * Math.PI / 180)}
                    stroke="#C85A32"
                    strokeWidth={0.3}
                    opacity={0.08}
                />
            ))}
        </g>
    );
}

function RadarCenter({ isActive }: { isActive: boolean }) {
    return (
        <g>
            {/* Pulsing center dot */}
            <motion.circle
                cx={120}
                cy={120}
                r={5}
                initial={{ r: 5 }}
                fill="#C85A32"
                filter="drop-shadow(0 0 8px #C85A32)"
                animate={isActive ? { r: [5, 7, 5] } : undefined}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            />
            {/* Outer pulse rings */}
            <motion.circle
                cx={120}
                cy={120}
                r={9}
                initial={{ r: 9, opacity: 0.4 }}
                fill="none"
                stroke="#C85A32"
                strokeWidth={1.5}
                opacity={0.4}
                animate={isActive ? { r: [9, 13], opacity: [0.4, 0] } : undefined}
                transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
            />
            <motion.circle
                cx={120}
                cy={120}
                r={13}
                initial={{ r: 13, opacity: 0.2 }}
                fill="none"
                stroke="#C85A32"
                strokeWidth={1}
                opacity={0.2}
                animate={isActive ? { r: [13, 17], opacity: [0.2, 0] } : undefined}
                transition={{ duration: 2, repeat: Infinity, delay: 1, ease: "easeOut" }}
            />
        </g>
    );
}

function RadarLegend({ maxRadius }: { maxRadius: number }) {
    const steps = [maxRadius * 0.25, maxRadius * 0.5, maxRadius * 0.75, maxRadius];

    return (
        <g>
            {steps.map((r, i) => (
                <g key={`legend-${i}`}>
                    <line
                        x1={120}
                        y1={120 - r}
                        x2={135}
                        y2={120 - r}
                        stroke="#C85A32"
                        strokeWidth={0.5}
                        opacity={0.3}
                    />
                    <text
                        x={138}
                        y={120 - r + 3}
                        fontSize="8"
                        fill="#3E2723"
                        opacity={0.5}
                        fontFamily="system-ui, sans-serif"
                    >
                        {((r / maxRadius) * 2.5).toFixed(1)} km
                    </text>
                </g>
            ))}
        </g>
    );
}

function RadarCardinals({ maxRadius }: { maxRadius: number }) {
    const directions = [
        { label: "N", angle: 0 },
        { label: "E", angle: 90 },
        { label: "S", angle: 180 },
        { label: "W", angle: 270 },
    ];

    return (
        <g>
            {directions.map(({ label, angle }) => (
                <text
                    key={label}
                    x={120 + (maxRadius + 12) * Math.sin(angle * Math.PI / 180)}
                    y={120 - (maxRadius + 12) * Math.cos(angle * Math.PI / 180)}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="9"
                    fill="#C85A32"
                    fontWeight={600}
                    fontFamily="system-ui, sans-serif"
                    style={{ textTransform: "uppercase" }}
                >
                    {label}
                </text>
            ))}
        </g>
    );
}


export function Radar({ travelers, activeTravelerId, onTravelerClick }: RadarProps) {
    const prefersReducedMotion = typeof window !== "undefined" 
        ? window.matchMedia("(prefers-reduced-motion: reduce)").matches 
        : false;

    const maxRadius = 100;

    return (
        <div className="w-full h-full relative flex items-center justify-center">
            <svg viewBox="0 0 240 240" className="w-full h-full object-cover" aria-label="Nearby travelers radar">
                <RadarGrid maxRadius={maxRadius} />
                <RadarLegend maxRadius={maxRadius} />
                <RadarCardinals maxRadius={maxRadius} />
                <RadarCenter isActive={!prefersReducedMotion} />
                <RadarSweep isActive={!prefersReducedMotion} />
                {travelers.map((traveler) => (
                    <TravelerBlip
                        key={traveler.id}
                        traveler={traveler}
                        isActive={traveler.id === activeTravelerId}
                        maxRadius={maxRadius}
                        onClick={() => onTravelerClick(traveler.id)}
                    />
                ))}
            </svg>
        </div>
    );
}