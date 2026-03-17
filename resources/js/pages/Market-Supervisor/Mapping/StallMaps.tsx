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
    console.log('StallMap component mounted with stalls:', initialStalls);
    const [selectedStall, setSelectedStall] = useState<string | null>(null);
    const [occupiedStalls, setOccupiedStalls] = useState<string[]>([]);
    const [zoomLevel, setZoomLevel] = useState(1);
    const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const mapRef = useRef<HTMLDivElement>(null);

    // Log selectedStall changes
    useEffect(() => {
        console.log('selectedStall changed to:', selectedStall);
    }, [selectedStall]);

    // Fetch occupied stalls from API
    useEffect(() => {
        const fetchOccupiedStalls = async () => {
            try {
                const response = await fetch('/api/stalls/occupied');
                const data = await response.json();

                // Handle both array and object responses
                const occupiedIds = Array.isArray(data)
                    ? (Object.values(data) as { gym_id: string }[]).map(
                          (stall) => stall.gym_id,
                      )
                    : (Object.values(data) as { gym_id: string }[]).map(
                          (stall) => stall.gym_id,
                      );

                setOccupiedStalls(occupiedIds);
            } catch (error) {
                console.error('Error fetching occupied stalls:', error);
            }
        };

        fetchOccupiedStalls();
    }, []);

    // ─── SVG Load Handler ───────────────────────────────────────
    const handleSvgLoad = (e: React.SyntheticEvent<HTMLObjectElement>) => {
        console.log('SVG load handler triggered');
        const svgObject = e.target as HTMLObjectElement;
        const svgDoc = svgObject.contentDocument;
        if (!svgDoc) {
            console.error('SVG contentDocument not found');
            return;
        }
        console.log('SVG document loaded successfully');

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
            console.log('SVG Click detected');

            // Prevent event bubbling up to the pan/zoom handlers
            event.stopPropagation();

            const target = event.target as SVGElement;
            console.log('Click target:', target);

            const cellElement = target.closest('[data-cell-id^="gym_"]');
            console.log('Cell element found:', cellElement);

            if (cellElement) {
                const dataCellId = cellElement.getAttribute('data-cell-id');
                console.log('Data cell ID:', dataCellId);

                if (dataCellId) {
                    console.log('Setting selected stall to:', dataCellId);
                    setSelectedStall(dataCellId);
                }
            } else {
                console.log('No cell element found for click');
            }
        });

        // Set cursor to pointer and add initial highlights
        const gymElements = svgDoc.querySelectorAll('[data-cell-id^="gym_"]');
        console.log('Found gym elements:', gymElements.length);
        gymElements.forEach((element, index) => {
            const dataCellId = element.getAttribute('data-cell-id');
            console.log(`Gym element ${index}:`, dataCellId);

            // Check if this stall is occupied
            const isOccupied = occupiedStalls.includes(dataCellId || '');

            // Find stall data for more detailed status
            const stallData = initialStalls.find(
                (s) => s.gym_id === dataCellId,
            );
            const stallStatus = stallData?.status || 'available';

            (element as HTMLElement).style.cursor = 'pointer';

            // Visual feedback for interaction (no selection highlighting)
            const rect = element.querySelector('rect');
            if (rect) {
                if (stallStatus === 'occupied' || isOccupied) {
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

    // Update highlights when occupied stalls change
    useEffect(() => {
        console.log(
            'useEffect triggered - occupiedStalls changed:',
            occupiedStalls,
        );

        const svgObject = mapRef.current?.querySelector('object');
        const svgDoc = svgObject?.contentDocument;
        if (!svgDoc) {
            console.log('No SVG document found');
            return;
        }

        const gymElements = svgDoc.querySelectorAll('[data-cell-id^="gym_"]');
        gymElements.forEach((element) => {
            const dataCellId = element.getAttribute('data-cell-id');

            // Check if this stall is occupied
            const isOccupied = occupiedStalls.includes(dataCellId || '');

            // Find stall data for more detailed status
            const stallData = initialStalls.find(
                (s) => s.gym_id === dataCellId,
            );
            const stallStatus = stallData?.status || 'available';

            const rect = element.querySelector('rect');
            if (rect) {
                if (stallStatus === 'occupied' || isOccupied) {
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
    }, [occupiedStalls, initialStalls]);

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
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Always render drawer for smooth transitions */}
            {(() => {
                const stall = selectedStall
                    ? initialStalls.find((s) => s.gym_id === selectedStall)
                    : null;

                return (
                    <>
                        {/* Backdrop */}
                        <div
                            className={`
                                fixed inset-0 bg-black/80 z-40 
                                transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]
                                ${selectedStall ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}
                            `}
                            onClick={() => setSelectedStall(null)}
                        />

                        {/* Drawer – enhanced smooth animation */}
                        <div
                            className={`
                                fixed right-0 z-50
                                top-6 bottom-6
                                w-full max-w-[92%] xs:max-w-[420px] sm:max-w-[440px]
                                mx-3 sm:mx-4
                                bg-white 
                                border-2 border-gray-300/80
                                rounded-2xl sm:rounded-3xl
                                shadow-xl shadow-gray-800/15
                                overflow-hidden
                                flex flex-col
                                transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]
                                will-change-transform,opacity
                                ${
                                    selectedStall
                                        ? 'translate-x-0 scale-100 opacity-100'
                                        : 'translate-x-[110%] scale-95 opacity-0 pointer-events-none'
                                }
                            `}
                        >
                            {stall && (
                                <>
                                    {/* Header */}
                                    <div className="shrink-0 px-5 py-4 border-b border-gray-200/80 bg-gradient-to-b from-gray-50 to-white/80">
                                        <div className="flex items-center justify-between gap-4">
                                            <div>
                                                <h3 className="text-xl font-bold text-gray-900 tracking-tight">
                                                    Stall {stall.stall_number}
                                                </h3>
                                                <p className="text-sm text-gray-600 mt-0.5 font-medium">
                                                    {stall.establishment.replace(
                                                        '_',
                                                        ' ',
                                                    )}
                                                </p>
                                            </div>

                                            <button
                                                onClick={() =>
                                                    setSelectedStall(null)
                                                }
                                                className="p-2 -mr-1 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                                                aria-label="Close"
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
                                                        d="M6 18L18 6M6 6l12 12"
                                                    />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 bg-gray-50/40">
                                        {/* Status */}
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm font-medium text-gray-600">
                                                Status
                                            </span>
                                            <span
                                                className={`
                                                    px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wide
                                                    ${
                                                        stall.status ===
                                                        'available'
                                                            ? 'bg-green-100 text-green-800 border border-green-200'
                                                            : stall.status ===
                                                                'occupied'
                                                              ? 'bg-red-100   text-red-800 border border-red-200'
                                                              : stall.status ===
                                                                  'reserved'
                                                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                                                : 'bg-gray-100  text-gray-800 border border-gray-300'
                                                    }
                                                `}
                                            >
                                                {stall.status}
                                            </span>
                                        </div>

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            {stall.vendor && (
                                                <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                                                    <div className="flex items-center gap-2 mb-2.5">
                                                        <svg
                                                            className="w-4.5 h-4.5 text-blue-600"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            viewBox="0 0 24 24"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                strokeWidth={2}
                                                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                                            />
                                                        </svg>
                                                        <h4 className="text-sm font-semibold text-gray-800">
                                                            Vendor
                                                        </h4>
                                                    </div>
                                                    <p className="text-sm font-medium text-gray-900">
                                                        {stall.vendor}
                                                    </p>
                                                </div>
                                            )}

                                            {stall.rental_rate && (
                                                <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                                                    <div className="flex items-center gap-2 mb-2.5">
                                                        <svg
                                                            className="w-4.5 h-4.5 text-blue-600"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            viewBox="0 0 24 24"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                strokeWidth={2}
                                                                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                                                            />
                                                        </svg>
                                                        <h4 className="text-sm font-semibold text-gray-800">
                                                            Monthly Rent
                                                        </h4>
                                                    </div>
                                                    <p className="text-xl font-bold text-blue-700">
                                                        ₱
                                                        {Number(
                                                            stall.rental_rate,
                                                        ).toLocaleString()}
                                                        <span className="text-xs font-normal text-gray-500 ml-1.5">
                                                            /mo
                                                        </span>
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                                            <div className="flex items-center gap-2 mb-2.5">
                                                <svg
                                                    className="w-4.5 h-4.5 text-blue-600"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1"
                                                    />
                                                </svg>
                                                <h4 className="text-sm font-semibold text-gray-800">
                                                    Establishment
                                                </h4>
                                            </div>
                                            <p className="text-sm text-gray-700">
                                                {stall.establishment.replace(
                                                    '_',
                                                    ' ',
                                                )}
                                            </p>
                                        </div>

                                        {/* Payment History Section */}
                                        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                                            <div className="flex items-center gap-2 mb-3">
                                                <svg
                                                    className="w-4.5 h-4.5 text-blue-600"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                                    />
                                                </svg>
                                                <h4 className="text-sm font-semibold text-gray-800">
                                                    Payment History
                                                </h4>
                                            </div>

                                            {/* Sample Payment History - replace with actual data */}
                                            <div className="space-y-2">
                                                {stall.status === 'occupied' ? (
                                                    <>
                                                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                                            <div>
                                                                <p className="text-xs font-medium text-gray-900">
                                                                    January 2026
                                                                </p>
                                                                <p className="text-[10px] text-gray-500">
                                                                    Paid on Jan
                                                                    5, 2026
                                                                </p>
                                                            </div>
                                                            <span className="text-sm font-bold text-green-600">
                                                                ₱ 1,200
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                                            <div>
                                                                <p className="text-xs font-medium text-orange-600">
                                                                    December
                                                                    2025
                                                                </p>
                                                                <p className="text-[10px] text-orange-500">
                                                                    Missed - Due
                                                                    Dec 1, 2025
                                                                </p>
                                                            </div>
                                                            <span className="text-sm font-bold text-red-600">
                                                                ₱ 1,200
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                                            <div>
                                                                <p className="text-xs font-medium text-gray-900">
                                                                    November
                                                                    2025
                                                                </p>
                                                                <p className="text-[10px] text-gray-500">
                                                                    Paid on Nov
                                                                    2, 2025
                                                                </p>
                                                            </div>
                                                            <span className="text-sm font-bold text-green-600">
                                                                ₱ 1,200
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between items-center py-2">
                                                            <div>
                                                                <p className="text-xs font-medium text-gray-900">
                                                                    October 2025
                                                                </p>
                                                                <p className="text-[10px] text-gray-500">
                                                                    Paid on Oct
                                                                    1, 2025
                                                                </p>
                                                            </div>
                                                            <span className="text-sm font-bold text-green-600">
                                                                ₱ 1,200
                                                            </span>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div className="text-center py-6">
                                                        <svg
                                                            className="w-8 h-8 text-gray-300 mx-auto mb-2"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            viewBox="0 0 24 24"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                strokeWidth={2}
                                                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                                            />
                                                        </svg>
                                                        <p className="text-sm text-gray-500 font-medium">
                                                            No payment history
                                                            yet
                                                        </p>
                                                        <p className="text-xs text-gray-400 mt-1">
                                                            Payment history will
                                                            appear here once the
                                                            stall is occupied
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="text-xs text-gray-500 flex justify-between pt-3 border-t border-gray-200/60">
                                            <span>Stall ID: {stall.id}</span>
                                            <span>Gym ID: {stall.gym_id}</span>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </>
                );
            })()}
        </AppSidebarLayout>
    );
}
