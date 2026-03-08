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

                {/* Aisles */}
                <line
                    x1="20"
                    y1="90"
                    x2="430"
                    y2="90"
                    stroke="#9CA3AF"
                    strokeWidth="1"
                    strokeDasharray="5,5"
                />
                <line
                    x1="20"
                    y1="160"
                    x2="430"
                    y2="160"
                    stroke="#9CA3AF"
                    strokeWidth="1"
                    strokeDasharray="5,5"
                />
                <line
                    x1="120"
                    y1="20"
                    x2="120"
                    y2="260"
                    stroke="#9CA3AF"
                    strokeWidth="1"
                    strokeDasharray="5,5"
                />
                <line
                    x1="220"
                    y1="20"
                    x2="220"
                    y2="260"
                    stroke="#9CA3AF"
                    strokeWidth="1"
                    strokeDasharray="5,5"
                />
                <line
                    x1="320"
                    y1="20"
                    x2="320"
                    y2="260"
                    stroke="#9CA3AF"
                    strokeWidth="1"
                    strokeDasharray="5,5"
                />

                {/* Section labels */}
                <text
                    x="70"
                    y="40"
                    textAnchor="middle"
                    className="fill-gray-600 text-sm font-semibold"
                >
                    Section A
                </text>
                <text
                    x="170"
                    y="40"
                    textAnchor="middle"
                    className="fill-gray-600 text-sm font-semibold"
                >
                    Section B
                </text>
                <text
                    x="270"
                    y="40"
                    textAnchor="middle"
                    className="fill-gray-600 text-sm font-semibold"
                >
                    Section C
                </text>

                {/* Stalls */}
                {stalls.map((stall) => (
                    <g key={stall.id}>
                        <rect
                            x={stall.x}
                            y={stall.y}
                            width="80"
                            height="50"
                            fill={
                                stall.occupied
                                    ? '#EF4444'
                                    : selectedStall === stall.id
                                      ? '#3B82F6'
                                      : '#10B981'
                            }
                            stroke="#1F2937"
                            strokeWidth="2"
                            rx="4"
                            className="cursor-pointer transition-all hover:opacity-80"
                            onClick={() =>
                                !stall.occupied && onStallSelect(stall.id)
                            }
                        />
                        <text
                            x={stall.x + 40}
                            y={stall.y + 30}
                            textAnchor="middle"
                            className="fill-white text-sm font-semibold pointer-events-none"
                        >
                            {stall.id}
                        </text>
                        {stall.occupied && (
                            <text
                                x={stall.x + 40}
                                y={stall.y + 42}
                                textAnchor="middle"
                                className="fill-white text-xs pointer-events-none"
                            >
                                Occupied
                            </text>
                        )}
                    </g>
                ))}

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
