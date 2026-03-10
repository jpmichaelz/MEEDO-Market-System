interface Stall {
    id: string;
    x: number;
    y: number;
    occupied: boolean;
}

interface StallMapProps {
    stalls: Stall[];
    selectedStall: string;
    onStallSelect: (stallId: string) => void;
}

export default function StallMap({
    stalls,
    selectedStall,
    onStallSelect,
}: StallMapProps) {
    return (
        <div className="bg-gray-100 rounded-lg p-4">
            <svg
                width="100%"
                height="280"
                viewBox="0 0 450 280"
                className="w-full h-auto"
            >
                {/* Market boundary */}
                <rect
                    x="20"
                    y="20"
                    width="410"
                    height="240"
                    fill="none"
                    stroke="#374151"
                    strokeWidth="2"
                />
                {/* Legend */}
                <g transform="translate(30, 220)">
                    <rect
                        x="0"
                        y="0"
                        width="15"
                        height="15"
                        fill="#10B981"
                        rx="2"
                    />
                    <text x="20" y="12" className="fill-gray-600 text-xs">
                        Available
                    </text>

                    <rect
                        x="80"
                        y="0"
                        width="15"
                        height="15"
                        fill="#3B82F6"
                        rx="2"
                    />
                    <text x="100" y="12" className="fill-gray-600 text-xs">
                        Selected
                    </text>

                    <rect
                        x="160"
                        y="0"
                        width="15"
                        height="15"
                        fill="#EF4444"
                        rx="2"
                    />
                    <text x="180" y="12" className="fill-gray-600 text-xs">
                        Occupied
                    </text>
                </g>
            </svg>
        </div>
    );
}
