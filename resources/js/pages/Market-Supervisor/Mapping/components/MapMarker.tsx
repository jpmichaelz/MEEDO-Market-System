interface MapMarkerProps {
    position?: { x: number; y: number };
    isVisible: boolean;
    establishment?: string;
}

export default function MapMarker({
    position,
    isVisible,
    establishment,
}: MapMarkerProps) {
    if (!isVisible || !position) return null;

    const isPublicMarket =
        establishment === 'public_market' ||
        establishment === 'Public Market';

    const width = isPublicMarket ? 120 : 32;
    const height = isPublicMarket ? 158 : 42;

    return (
        <div
            style={{
                position: 'absolute',
                left: position.x,
                top: position.y,
                transform: 'translate(-50%, -100%)',
                pointerEvents: 'none',
                zIndex: 10,
                filter: isPublicMarket
                    ? 'drop-shadow(0 8px 16px rgba(0,0,0,0.45))'
                    : 'drop-shadow(0 2px 6px rgba(0,0,0,0.35))',
                animation: 'markerPop 0.2s cubic-bezier(0.34,1.56,0.64,1)',
            }}
        >
            {/* Pulsing highlight ripple at the base of the stall */}
            <div
                className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-6 h-6 rounded-full bg-blue-500/30 animate-ping pointer-events-none"
            />
            <svg
                width={width}
                height={height}
                viewBox="0 0 32 42"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M16 0C7.163 0 0 7.163 0 16C0 24.837 16 42 16 42C16 42 32 24.837 32 16C32 7.163 24.837 0 16 0Z"
                    fill="#2563eb"
                />
                <circle cx="16" cy="16" r="7" fill="white" />
            </svg>
        </div>
    );
}
