import { useState } from 'react';
import { useTransformEffect } from 'react-zoom-pan-pinch';

interface MapMarkerProps {
    position?: { x: number; y: number };
    isVisible: boolean;
    establishment?: string;
    initialScale?: number;
}

export default function MapMarker({
    position,
    isVisible,
    initialScale = 1,
}: MapMarkerProps) {
    const [scale, setScale] = useState<number>(initialScale);

    // Track current zoom scale from react-zoom-pan-pinch to counter-scale the marker
    useTransformEffect(({ state }) => {
        if (state.scale && state.scale > 0) {
            setScale(state.scale);
        }
    });

    if (!isVisible || !position) return null;

    // Counter scale multiplier so the pin remains exactly ~34px on screen regardless of zoom level
    const counterScale = 1 / (scale || 1);

    return (
        <div
            style={{
                position: 'absolute',
                left: position.x,
                top: position.y,
                transform: `translate(-50%, -100%) scale(${counterScale})`,
                transformOrigin: 'bottom center',
                pointerEvents: 'none',
                zIndex: 30,
                willChange: 'transform',
            }}
        >
            {/* Animated sonar beacon rings at exact stall point */}
            <div className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-8 h-8 pointer-events-none flex items-center justify-center">
                <div className="absolute w-8 h-8 rounded-full bg-blue-500/30 animate-ping" />
                <div className="w-3 h-3 rounded-full bg-blue-600 border-2 border-white shadow-md" />
            </div>

            {/* Modern Google-maps style Pin Badge */}
            <div className="relative flex flex-col items-center select-none filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.35)] animate-in fade-in zoom-in-75 duration-200">
                <svg
                    width="34"
                    height="44"
                    viewBox="0 0 34 44"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <defs>
                        <linearGradient
                            id="pinGradient"
                            x1="17"
                            y1="0"
                            x2="17"
                            y2="44"
                            gradientUnits="userSpaceOnUse"
                        >
                            <stop stopColor="#3b82f6" />
                            <stop offset="1" stopColor="#1d4ed8" />
                        </linearGradient>
                    </defs>
                    <path
                        d="M17 0C7.611 0 0 7.611 0 17C0 26.389 17 44 17 44C17 44 34 26.389 34 17C34 7.611 26.389 0 17 0Z"
                        fill="url(#pinGradient)"
                    />
                    <circle cx="17" cy="17" r="7.5" fill="white" />
                    <circle cx="17" cy="17" r="4.5" fill="#1d4ed8" />
                </svg>
            </div>
        </div>
    );
}
