import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import type { Stall } from './types';

interface StallMapProps {
    stalls: Stall[];
    selectedStall?: string;
    onStallSelect: (stallId: string) => void;
}

export default function StallMap({
    stalls,
    selectedStall,
    onStallSelect,
}: StallMapProps) {
    const [zoomLevel, setZoomLevel] = useState(1);
    const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [hasDragged, setHasDragged] = useState(false);
    const [checkingStall, setCheckingStall] = useState<string | null>(null);
    const mapRef = useRef<HTMLDivElement>(null);

    // Filter available stalls (no need to assign coordinates for overlay)
    const availableStalls = stalls.filter(
        (stall) => stall.status === 'available',
    );

    // ─── Real-time Stall Availability Check ─────────────────────
    const checkStallAvailability = async (
        stallId: string,
    ): Promise<boolean> => {
        try {
            setCheckingStall(stallId);

            // Find the actual stall record to get the correct ID
            const stallRecord = stalls.find(
                (s) =>
                    s.id === stallId ||
                    s.name?.includes(stallId) ||
                    s.stall_number === `GYM-${stallId}` ||
                    s.stall_number === stallId,
            );

            if (!stallRecord) {
                return false;
            }

            const response = await axios.get(
                `/api/stalls/${stallRecord.id}/availability`,
            );

            if (response.data.success && response.data.available) {
                return true;
            } else {
                toast.error('Stall No Longer Available', {
                    description:
                        response.data.message ||
                        'This stall has been taken by another vendor.',
                    duration: 5000,
                });
                return false;
            }
        } catch (error: unknown) {
            console.error('Error checking stall availability:', error);
            toast.error('Connection Error', {
                description:
                    'Unable to verify stall availability. Please try again.',
                duration: 5000,
            });
            return false;
        } finally {
            setCheckingStall(null);
        }
    };

    // ─── SVG Load Handler ───────────────────────────────────────
    const handleSvgLoad = (e: React.SyntheticEvent<HTMLObjectElement>) => {
        const svgObject = e.target as HTMLObjectElement;
        const svgDoc = svgObject.contentDocument;
        if (!svgDoc) {
            console.error('SVG contentDocument not found');
            return;
        }

        // Guard against multiple listeners if handleSvgLoad is called multiple times
        const initializedDoc = svgDoc as { _stallMapInitialized?: boolean };
        if (initializedDoc._stallMapInitialized) return;
        initializedDoc._stallMapInitialized = true;

        // Add a global click listener to the SVG document
        svgDoc.addEventListener('click', (event) => {
            // Prevent event bubbling up to the pan/zoom handlers
            event.stopPropagation();

            const target = event.target as SVGElement;
            const cellElement = target.closest('[data-cell-id^="gym_"]');

            if (cellElement) {
                const dataCellId = cellElement.getAttribute('data-cell-id');
                if (dataCellId) {
                    const stallId = dataCellId.replace('gym_', '');

                    // Check if this stall is available
                    const isAvailable = availableStalls.some(
                        (stall) =>
                            stall.id === stallId ||
                            (stall.name && stall.name.includes(stallId || '')),
                    );

                    if (isAvailable) {
                        // Perform real-time availability check before selecting
                        checkStallAvailability(stallId).then(
                            (reallyAvailable) => {
                                if (reallyAvailable) {
                                    onStallSelect(stallId);
                                }
                            },
                        );
                    }
                }
            }
        });

        // Set cursor to pointer and add initial highlights
        const gymElements = svgDoc.querySelectorAll('[data-cell-id^="gym_"]');
        gymElements.forEach((element) => {
            const dataCellId = element.getAttribute('data-cell-id');
            const stallId = dataCellId?.replace('gym_', '');
            const isSelected = stallId === selectedStall;
            const isChecking = checkingStall === stallId;

            // Check if this stall is available
            const isAvailable = availableStalls.some(
                (stall) =>
                    stall.id === stallId ||
                    (stall.name && stall.name.includes(stallId || '')),
            );

            // Check if this stall is reserved (not available but might be reserved vs occupied)
            const stall = stalls.find(
                (s) =>
                    s.id === stallId ||
                    (s.name && s.name.includes(stallId || '')),
            );
            const isReserved = stall && stall.status === 'reserved';
            const isOccupied = stall && stall.status === 'occupied';

            (element as HTMLElement).style.cursor =
                isAvailable && !isChecking ? 'pointer' : 'not-allowed';

            // Visual feedback for interaction
            const rect = element.querySelector('rect');
            if (rect) {
                if (isChecking) {
                    rect.style.fill = '#3b82f6'; // Blue for checking
                    rect.style.stroke = '#1d4ed8'; // Darker blue stroke
                    rect.style.strokeWidth = '3';
                    rect.style.opacity = '0.8';
                } else if (isSelected) {
                    rect.style.fill = '#dc2626'; // Bright red for selected
                    rect.style.stroke = '#991b1b'; // Darker red stroke
                    rect.style.strokeWidth = '5';
                    rect.style.opacity = '1';
                } else if (isAvailable) {
                    rect.style.fill = '#22c55e'; // Green for available
                    rect.style.stroke = '#16a34a'; // Darker green stroke
                    rect.style.strokeWidth = '2';
                    rect.style.opacity = '1';
                } else if (isReserved) {
                    rect.style.fill = '#f59e0b'; // Amber/orange for reserved
                    rect.style.stroke = '#d97706'; // Darker amber stroke
                    rect.style.strokeWidth = '2';
                    rect.style.opacity = '0.8';
                } else if (isOccupied) {
                    rect.style.fill = '#dc2626'; // Red for occupied
                    rect.style.stroke = '#991b1b'; // Darker red stroke
                    rect.style.strokeWidth = '2';
                    rect.style.opacity = '0.7';
                } else {
                    rect.style.fill = '#6b7280'; // Gray for other unavailable
                    rect.style.stroke = '#374151'; // Darker gray stroke
                    rect.style.strokeWidth = '2';
                    rect.style.opacity = '0.5';
                }
            }
        });
    };

    // Update highlights when selectedStall or checkingStall changes
    useEffect(() => {
        const svgObject = mapRef.current?.querySelector('object');
        const svgDoc = svgObject?.contentDocument;
        if (!svgDoc) return;

        const gymElements = svgDoc.querySelectorAll('[data-cell-id^="gym_"]');
        gymElements.forEach((element) => {
            const dataCellId = element.getAttribute('data-cell-id');
            const stallId = dataCellId?.replace('gym_', '');
            const isSelected = stallId === selectedStall;
            const isChecking = checkingStall === stallId;

            // Check stall status for proper coloring
            const isAvailable = availableStalls.some(
                (stall) =>
                    stall.id === stallId ||
                    (stall.name && stall.name.includes(stallId || '')),
            );
            const stall = stalls.find(
                (s) =>
                    s.id === stallId ||
                    (s.name && s.name.includes(stallId || '')),
            );
            const isReserved = stall && stall.status === 'reserved';
            const isOccupied = stall && stall.status === 'occupied';

            const rect = element.querySelector('rect');
            if (rect) {
                if (isChecking) {
                    rect.style.setProperty('fill', '#3b82f6', 'important'); // Blue for checking
                    rect.style.setProperty('stroke', '#1d4ed8', 'important');
                    rect.style.strokeWidth = '3';
                    rect.style.opacity = '0.8';
                } else if (isSelected) {
                    rect.style.setProperty('fill', '#dc2626', 'important'); // Bright red for selected
                    rect.style.setProperty('stroke', '#991b1b', 'important');
                    rect.style.strokeWidth = '5';
                    rect.style.opacity = '1';
                } else if (isAvailable) {
                    rect.style.setProperty('fill', '#22c55e', 'important'); // Green for available
                    rect.style.setProperty('stroke', '#16a34a', 'important');
                    rect.style.strokeWidth = '2';
                    rect.style.opacity = '1';
                } else if (isReserved) {
                    rect.style.setProperty('fill', '#f59e0b', 'important'); // Amber/orange for reserved
                    rect.style.setProperty('stroke', '#d97706', 'important');
                    rect.style.strokeWidth = '2';
                    rect.style.opacity = '0.8';
                } else if (isOccupied) {
                    rect.style.setProperty('fill', '#dc2626', 'important'); // Red for occupied
                    rect.style.setProperty('stroke', '#991b1b', 'important');
                    rect.style.strokeWidth = '2';
                    rect.style.opacity = '0.7';
                } else {
                    rect.style.setProperty('fill', '#6b7280', 'important'); // Gray for other unavailable
                    rect.style.setProperty('stroke', '#374151', 'important');
                    rect.style.strokeWidth = '2';
                    rect.style.opacity = '0.5';
                }
            }
        });
    }, [selectedStall, checkingStall, availableStalls, stalls]);

    // ─── Drag handling ───────────────────────────────────────
    const handleMouseDown = (e: React.MouseEvent) => {
        if (e.button !== 0) return; // only left click
        e.stopPropagation();

        setIsDragging(true);
        setHasDragged(false);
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
            setHasDragged(true);
            setPanOffset(newOffset);
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);

        // Only handle click if we didn't drag - SVG handles its own clicks
        if (!hasDragged) {
            // No additional handling needed - SVG click handlers work directly
        }

        setHasDragged(false);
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
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                    Select Your Stall
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                    Interactive stall map — click available stalls to select
                </p>
            </div>

            <div
                className="h-[60vh] bg-gray-100 relative overflow-hidden"
                ref={mapRef}
                style={{
                    touchAction: 'none',
                    cursor: isDragging ? 'grabbing' : 'grab',
                }}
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
                        <div className="w-3 h-3 rounded bg-[#3b82f6] border border-[#1d4ed8]"></div>
                        <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-tight">
                            Checking
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-[#ef4444] border border-[#b91c1c]"></div>
                        <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-tight">
                            Selected
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-[#f59e0b] border border-[#d97706]"></div>
                        <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-tight">
                            Reserved
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-[#dc2626] border border-[#991b1b]"></div>
                        <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-tight">
                            Occupied
                        </span>
                    </div>
                </div>

                <div className="relative w-full h-full overflow-hidden">
                    <div
                        className="w-full h-full transition-transform duration-150 ease-out"
                        style={{
                            transform: `scale(${zoomLevel}) translate(${panOffset.x}px, ${panOffset.y}px)`,
                            transformOrigin: '0 0',
                        }}
                    >
                        <object
                            data="/FloorPlanMaps/Public_Gymnasium_Floor_Plan.svg"
                            type="image/svg+xml"
                            className="w-full h-full object-contain select-none"
                            onLoad={handleSvgLoad}
                            style={{ pointerEvents: 'all' }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
