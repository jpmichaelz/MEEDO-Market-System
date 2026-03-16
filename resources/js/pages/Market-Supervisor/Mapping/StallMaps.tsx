import { Head } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

interface Stall {
    id: number;
    stall_number: string;
    status: string;
    vendor?: string;
    rental_rate?: number;
    establishment: string;
    gym_id: string;
}

interface StallMapsProps {
    stalls: Stall[];
}

// Stall coordinates for SVG positioning
const stallCoordinates: { [key: string]: { x: number; y: number } } = {
    gym_1: { x: 1935, y: 685 },
    gym_2: { x: 1935, y: 781 },
    gym_3: { x: 1935, y: 878 },
    gym_4: { x: 1805, y: 985 },
    gym_5: { x: 1695, y: 985 },
    gym_6: { x: 1585, y: 985 },
    gym_7: { x: 1475, y: 985 },
    gym_8: { x: 1365, y: 985 },
    gym_9: { x: 1095, y: 985 },
    gym_10: { x: 985, y: 985 },
    gym_11: { x: 875, y: 985 },
    gym_12: { x: 765, y: 985 },
    gym_13: { x: 655, y: 985 },
    gym_14: { x: 365, y: 985 },
    gym_15: { x: 255, y: 985 },
};

export default function StallMap({ stalls: initialStalls }: StallMapsProps) {
    const [selectedStall, setSelectedStall] = useState<string | null>(null);
    const [occupiedStalls, setOccupiedStalls] = useState<string[]>([]);
    const [zoomLevel, setZoomLevel] = useState(1);
    const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const mapRef = useRef<HTMLDivElement>(null);

    // Fetch occupied stalls from API
    useEffect(() => {
        const fetchOccupiedStalls = async () => {
            try {
                const response = await fetch('/api/stalls/occupied');
                const data = await response.json();

                // Handle both array and object responses
                const occupiedIds = Array.isArray(data)
                    ? data.map((stall: { gym_id: string }) => stall.gym_id)
                    : Object.values(data).map((stall: any) => stall.gym_id);

                setOccupiedStalls(occupiedIds);
            } catch (error) {
                console.error('Error fetching occupied stalls:', error);
            }
        };

        fetchOccupiedStalls();
    }, []);

    // ─── SVG Load Handler ───────────────────────────────────────
    const handleSvgLoad = (e: React.SyntheticEvent<HTMLObjectElement>) => {
        const svgObject = e.target as HTMLObjectElement;
        const svgDoc = svgObject.contentDocument;
        if (!svgDoc) {
            console.error('SVG contentDocument not found');
            return;
        }

        // Guard against multiple listeners if handleSvgLoad is called multiple times
        if (
            (svgDoc as unknown as { _stallMapInitialized?: boolean })
                ._stallMapInitialized
        )
            return;
        (
            svgDoc as unknown as { _stallMapInitialized?: boolean }
        )._stallMapInitialized = true;

        // Add a global click listener to the SVG document
        svgDoc.addEventListener('click', (event) => {
            // Prevent event bubbling up to the pan/zoom handlers
            event.stopPropagation();

            const target = event.target as SVGElement;
            const cellElement = target.closest('[data-cell-id^="gym_"]');

            if (cellElement) {
                const dataCellId = cellElement.getAttribute('data-cell-id');
                if (dataCellId) {
                    setSelectedStall(dataCellId);
                }
            }
        });

        // Set cursor to pointer and add initial highlights
        const gymElements = svgDoc.querySelectorAll('[data-cell-id^="gym_"]');
        gymElements.forEach((element) => {
            const dataCellId = element.getAttribute('data-cell-id');
            const isSelected = dataCellId === selectedStall;

            // Check if this stall is occupied
            const isOccupied = occupiedStalls.includes(dataCellId || '');

            // Find stall data for more detailed status
            const stallData = initialStalls.find(
                (s) => s.gym_id === dataCellId,
            );
            const stallStatus = stallData?.status || 'available';

            (element as HTMLElement).style.cursor = 'pointer';

            // Visual feedback for interaction
            const rect = element.querySelector('rect');
            if (rect) {
                if (isSelected) {
                    rect.style.fill = '#dc2626'; // Bright red for selected
                    rect.style.stroke = '#991b1b'; // Darker red stroke
                    rect.style.strokeWidth = '5';
                    rect.style.opacity = '1';
                } else if (stallStatus === 'occupied' || isOccupied) {
                    rect.style.fill = '#dc2626'; // Red for occupied
                    rect.style.stroke = '#991b1b'; // Darker red stroke
                    rect.style.strokeWidth = '2';
                    rect.style.opacity = '0.7';
                } else if (stallStatus === 'reserved') {
                    rect.style.fill = '#f59e0b'; // Amber/orange for reserved
                    rect.style.stroke = '#d97706'; // Darker amber stroke
                    rect.style.strokeWidth = '2';
                    rect.style.opacity = '0.8';
                } else if (stallStatus === 'maintenance') {
                    rect.style.fill = '#6b7280'; // Gray for maintenance
                    rect.style.stroke = '#374151'; // Darker gray stroke
                    rect.style.strokeWidth = '2';
                    rect.style.opacity = '0.5';
                } else {
                    rect.style.fill = '#22c55e'; // Green for available
                    rect.style.stroke = '#16a34a'; // Darker green stroke
                    rect.style.strokeWidth = '2';
                    rect.style.opacity = '1';
                }
            }
        });

        console.log('SVG Interactivity initialized');
    };

    // Update highlights when selectedStall or occupied stalls change
    useEffect(() => {
        const svgObject = mapRef.current?.querySelector('object');
        const svgDoc = svgObject?.contentDocument;
        if (!svgDoc) return;

        const gymElements = svgDoc.querySelectorAll('[data-cell-id^="gym_"]');
        gymElements.forEach((element) => {
            const dataCellId = element.getAttribute('data-cell-id');
            const isSelected = dataCellId === selectedStall;

            // Check if this stall is occupied
            const isOccupied = occupiedStalls.includes(dataCellId || '');

            // Find stall data for more detailed status
            const stallData = initialStalls.find(
                (s) => s.gym_id === dataCellId,
            );
            const stallStatus = stallData?.status || 'available';

            const rect = element.querySelector('rect');
            if (rect) {
                if (isSelected) {
                    rect.style.setProperty('fill', '#dc2626', 'important'); // Bright red for selected
                    rect.style.setProperty('stroke', '#991b1b', 'important');
                    rect.style.strokeWidth = '5';
                    rect.style.opacity = '1';
                } else if (stallStatus === 'occupied' || isOccupied) {
                    rect.style.setProperty('fill', '#dc2626', 'important'); // Red for occupied
                    rect.style.setProperty('stroke', '#991b1b', 'important');
                    rect.style.strokeWidth = '2';
                    rect.style.opacity = '0.7';
                } else if (stallStatus === 'reserved') {
                    rect.style.setProperty('fill', '#f59e0b', 'important'); // Amber/orange for reserved
                    rect.style.setProperty('stroke', '#d97706', 'important');
                    rect.style.strokeWidth = '2';
                    rect.style.opacity = '0.8';
                } else if (stallStatus === 'maintenance') {
                    rect.style.setProperty('fill', '#6b7280', 'important'); // Gray for maintenance
                    rect.style.setProperty('stroke', '#374151', 'important');
                    rect.style.strokeWidth = '2';
                    rect.style.opacity = '0.5';
                } else {
                    rect.style.setProperty('fill', '#22c55e', 'important'); // Green for available
                    rect.style.setProperty('stroke', '#16a34a', 'important');
                    rect.style.strokeWidth = '2';
                    rect.style.opacity = '1';
                }
            }
        });
    }, [selectedStall, occupiedStalls, initialStalls]);

    // ─── Drag handling ───────────────────────────────────────
    const handleMouseDown = (e: React.MouseEvent) => {
        if (e.button !== 0) return; // only left click
        e.stopPropagation();

        setIsDragging(true);
        setDragStart({
            x: e.clientX - panOffset.x,
            y: e.clientY - panOffset.y,
        });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;

        const newOffset = {
            x: e.clientX - dragStart.x,
            y: e.clientY - dragStart.y,
        };

        // Check if we actually moved (dragged)
        const dragDistance = Math.sqrt(
            Math.pow(newOffset.x - panOffset.x, 2) +
                Math.pow(newOffset.y - panOffset.y, 2),
        );

        if (dragDistance > 5) {
            // 5px threshold
            setPanOffset(newOffset);
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleMouseLeave = () => {
        setIsDragging(false);
    };

    // ─── Wheel zoom ──────────────────────────────────────────
    useEffect(() => {
        const mapElement = mapRef.current;
        if (!mapElement) return;

        const handleWheel = (e: WheelEvent) => {
            e.preventDefault();

            const delta = e.deltaY > 0 ? -0.12 : 0.12;
            setZoomLevel((prev) => {
                const next = prev + delta;
                return Math.max(0.5, Math.min(3.5, next));
            });
        };

        mapElement.addEventListener('wheel', handleWheel, { passive: false });
        return () => mapElement.removeEventListener('wheel', handleWheel);
    }, []);

    // ─── Zoom control buttons ────────────────────────────────
    const handleZoomIn = () => setZoomLevel((p) => Math.min(p + 0.25, 3.5));
    const handleZoomOut = () => setZoomLevel((p) => Math.max(p - 0.25, 0.5));
    const handleZoomReset = () => {
        setZoomLevel(1);
        setPanOffset({ x: 0, y: 0 });
    };

    return (
        <AppSidebarLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Market Supervisor', href: '/market-supervisor' },
                { title: 'Stall Mapping', href: '#' },
            ]}
        >
            <Head title="Stall Mapping" />

            <div className="p-6">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-4 border-b border-gray-200">
                        <h1 className="text-2xl font-semibold text-gray-900">
                            Public Gymnasium Floor Plan
                        </h1>
                        <p className="text-sm text-gray-600 mt-1">
                            Interactive stall mapping view — click stalls for
                            details
                        </p>
                    </div>

                    <div
                        className="h-[70vh] bg-gray-100 relative overflow-hidden"
                        ref={mapRef}
                        style={{ touchAction: 'none' }}
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseLeave}
                    >
                        {/* Zoom Controls */}
                        <div className="absolute top-4 right-4 z-30 flex flex-col bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
                            <button
                                onClick={handleZoomIn}
                                className="p-2.5 hover:bg-gray-100 transition-colors border-b border-gray-200"
                                title="Zoom in"
                            >
                                <svg
                                    className="w-5 h-5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                                    />
                                </svg>
                            </button>
                            <button
                                onClick={handleZoomOut}
                                className="p-2.5 hover:bg-gray-100 transition-colors border-b border-gray-200"
                                title="Zoom out"
                            >
                                <svg
                                    className="w-5 h-5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M20 12H4"
                                    />
                                </svg>
                            </button>
                            <button
                                onClick={handleZoomReset}
                                className="p-2.5 hover:bg-gray-100 transition-colors"
                                title="Reset view"
                            >
                                <svg
                                    className="w-5 h-5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                    />
                                </svg>
                            </button>
                        </div>

                        {/* Zoom Level Indicator */}
                        <div className="absolute top-4 left-4 z-30 bg-white rounded-lg shadow-md border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700">
                            Zoom: {Math.round(zoomLevel * 100)}%
                        </div>

                        {/* Map Legend */}
                        <div className="absolute top-16 left-4 z-30 bg-white rounded-lg shadow-md border border-gray-200 p-2.5 flex flex-col gap-2 min-w-[120px]">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded bg-[#22c55e] border border-[#16a34a]"></div>
                                <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-tight">
                                    Available
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded bg-[#dc2626] border border-[#991b1b]"></div>
                                <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-tight">
                                    Occupied
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded bg-[#f59e0b] border border-[#d97706]"></div>
                                <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-tight">
                                    Reserved
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded bg-[#6b7280] border border-[#374151]"></div>
                                <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-tight">
                                    Maintenance
                                </span>
                            </div>
                        </div>

                        <div className="relative w-full h-full overflow-hidden">
                            <div
                                className="w-full h-full transition-transform duration-150 ease-out"
                                style={{
                                    transform: `scale(${zoomLevel}) translate(${panOffset.x}px, ${panOffset.y}px)`,
                                    transformOrigin: '0 0',
                                    cursor: isDragging ? 'grabbing' : 'grab',
                                }}
                            >
                                <object
                                    data="/FloorPlanMaps/Public_Gymnasium_Floor_Plan.svg"
                                    type="image/svg+xml"
                                    className="w-full h-full object-contain select-none"
                                    onLoad={handleSvgLoad}
                                    style={{ pointerEvents: 'all' }}
                                />

                                {/* Stall Information Popup */}
                                {selectedStall &&
                                    (() => {
                                        const stallData = initialStalls.find(
                                            (s) => s.gym_id === selectedStall,
                                        );
                                        const coords =
                                            stallCoordinates[selectedStall];
                                        if (!stallData || !coords) return null;

                                        return (
                                            <div
                                                className="absolute bg-white border-2 border-blue-500 rounded-lg shadow-2xl p-4 z-50 w-80 min-w-max"
                                                style={{
                                                    left: `${coords.x}px`,
                                                    top: `${coords.y - 80}px`,
                                                    transform:
                                                        'translate(-50%, -100%)',
                                                }}
                                                onClick={(e) =>
                                                    e.stopPropagation()
                                                }
                                            >
                                                <div className="flex justify-between items-start mb-3">
                                                    <h3 className="font-semibold text-gray-900 text-lg">
                                                        Stall{' '}
                                                        {stallData.stall_number}
                                                    </h3>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedStall(
                                                                null,
                                                            );
                                                        }}
                                                        className="text-gray-500 hover:text-gray-700 text-xl leading-none"
                                                    >
                                                        ×
                                                    </button>
                                                </div>

                                                <div className="space-y-2 text-sm">
                                                    <p>
                                                        Status:{' '}
                                                        <span
                                                            className={`font-semibold capitalize ${
                                                                stallData.status ===
                                                                'available'
                                                                    ? 'text-green-600'
                                                                    : stallData.status ===
                                                                        'occupied'
                                                                      ? 'text-red-600'
                                                                      : stallData.status ===
                                                                          'reserved'
                                                                        ? 'text-amber-600'
                                                                        : 'text-gray-600'
                                                            }`}
                                                        >
                                                            {stallData.status}
                                                        </span>
                                                    </p>
                                                    {stallData.vendor && (
                                                        <p>
                                                            Vendor:{' '}
                                                            <span className="font-medium">
                                                                {
                                                                    stallData.vendor
                                                                }
                                                            </span>
                                                        </p>
                                                    )}
                                                    {stallData.rental_rate && (
                                                        <p className="font-medium text-lg">
                                                            ₱
                                                            {stallData.rental_rate.toLocaleString()}
                                                            /month
                                                        </p>
                                                    )}
                                                    <p className="text-gray-600">
                                                        {stallData.establishment
                                                            .replace('_', ' ')
                                                            .replace(
                                                                /\b\w/g,
                                                                (l) =>
                                                                    l.toUpperCase(),
                                                            )}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })()}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
