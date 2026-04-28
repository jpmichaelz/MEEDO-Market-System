interface MapMarkerProps {
    position?: { x: number; y: number };
    isVisible: boolean;
}

export default function MapMarker({ position, isVisible }: MapMarkerProps) {
    if (!isVisible || !position) return null;

    return (
        <div
            style={{
                position: 'absolute',
                left: position.x,
                top: position.y,
                transform: 'translate(-50%, -100%)',
                pointerEvents: 'none',
                zIndex: 10,
                filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.35))',
                animation: 'markerPop 0.2s cubic-bezier(0.34,1.56,0.64,1)',
            }}
        >
            <svg
                width="32"
                height="42"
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
