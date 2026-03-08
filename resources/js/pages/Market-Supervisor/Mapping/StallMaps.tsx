import { Head } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

// Actual stall data from SVG - gym_1 to gym_15 with their coordinates
const stalls = [
    {
        id: 'gym_1',
        x: 1935,
        y: 685,
        name: 'Stall 1',
        label: 'S1',
        category: 'General',
        rating: 4.5,
        reviews: 234,
        hours: '8:00 AM - 9:00 PM',
        vendor: 'Vendor 1',
        status: 'available',
        price: '₱5,000/month',
    },
    {
        id: 'gym_2',
        x: 1935,
        y: 781,
        name: 'Stall 2',
        label: 'S2',
        category: 'General',
        rating: 4.2,
        reviews: 189,
        hours: '9:00 AM - 8:00 PM',
        vendor: 'Vendor 2',
        status: 'occupied',
        price: '₱4,500/month',
    },
    {
        id: 'gym_3',
        x: 1935,
        y: 878,
        name: 'Stall 3',
        label: 'S3',
        category: 'General',
        rating: 4.8,
        reviews: 412,
        hours: '10:00 AM - 7:00 PM',
        vendor: 'Vendor 3',
        status: 'available',
        price: '₱6,000/month',
    },
    {
        id: 'gym_4',
        x: 1805,
        y: 985,
        name: 'Stall 4',
        label: 'S4',
        category: 'General',
        rating: 4.3,
        reviews: 156,
        hours: '8:00 AM - 9:00 PM',
        vendor: 'Vendor 4',
        status: 'available',
        price: '₱5,200/month',
    },
    {
        id: 'gym_5',
        x: 1695,
        y: 985,
        name: 'Stall 5',
        label: 'S5',
        category: 'General',
        rating: 4.6,
        reviews: 278,
        hours: '9:00 AM - 8:00 PM',
        vendor: 'Vendor 5',
        status: 'occupied',
        price: '₱5,800/month',
    },
    {
        id: 'gym_6',
        x: 1585,
        y: 985,
        name: 'Stall 6',
        label: 'S6',
        category: 'General',
        rating: 4.1,
        reviews: 198,
        hours: '10:00 AM - 7:00 PM',
        vendor: 'Vendor 6',
        status: 'available',
        price: '₱4,800/month',
    },
    {
        id: 'gym_7',
        x: 1475,
        y: 985,
        name: 'Stall 7',
        label: 'S7',
        category: 'General',
        rating: 4.7,
        reviews: 345,
        hours: '8:00 AM - 9:00 PM',
        vendor: 'Vendor 7',
        status: 'available',
        price: '₱5,500/month',
    },
    {
        id: 'gym_8',
        x: 1365,
        y: 985,
        name: 'Stall 8',
        label: 'S8',
        category: 'General',
        rating: 4.4,
        reviews: 223,
        hours: '9:00 AM - 8:00 PM',
        vendor: 'Vendor 8',
        status: 'occupied',
        price: '₱5,300/month',
    },
    {
        id: 'gym_9',
        x: 1095,
        y: 985,
        name: 'Stall 9',
        label: 'S9',
        category: 'General',
        rating: 4.9,
        reviews: 467,
        hours: '8:00 AM - 9:00 PM',
        vendor: 'Vendor 9',
        status: 'available',
        price: '₱6,200/month',
    },
    {
        id: 'gym_10',
        x: 985,
        y: 985,
        name: 'Stall 10',
        label: 'S10',
        category: 'General',
        rating: 4.0,
        reviews: 145,
        hours: '10:00 AM - 7:00 PM',
        vendor: 'Vendor 10',
        status: 'available',
        price: '₱4,600/month',
    },
    {
        id: 'gym_11',
        x: 875,
        y: 985,
        name: 'Stall 11',
        label: 'S11',
        category: 'General',
        rating: 4.5,
        reviews: 289,
        hours: '8:00 AM - 9:00 PM',
        vendor: 'Vendor 11',
        status: 'occupied',
        price: '₱5,400/month',
    },
    {
        id: 'gym_12',
        x: 765,
        y: 985,
        name: 'Stall 12',
        label: 'S12',
        category: 'General',
        rating: 4.3,
        reviews: 201,
        hours: '9:00 AM - 8:00 PM',
        vendor: 'Vendor 12',
        status: 'available',
        price: '₱5,100/month',
    },
    {
        id: 'gym_13',
        x: 655,
        y: 985,
        name: 'Stall 13',
        label: 'S13',
        category: 'General',
        rating: 4.6,
        reviews: 334,
        hours: '10:00 AM - 7:00 PM',
        vendor: 'Vendor 13',
        status: 'available',
        price: '₱5,700/month',
    },
    {
        id: 'gym_14',
        x: 365,
        y: 985,
        name: 'Stall 14',
        label: 'S14',
        category: 'General',
        rating: 4.2,
        reviews: 178,
        hours: '8:00 AM - 9:00 PM',
        vendor: 'Vendor 14',
        status: 'occupied',
        price: '₱4,900/month',
    },
    {
        id: 'gym_15',
        x: 255,
        y: 985,
        name: 'Stall 15',
        label: 'S15',
        category: 'General',
        rating: 4.8,
        reviews: 389,
        hours: '9:00 AM - 8:00 PM',
        vendor: 'Vendor 15',
        status: 'available',
        price: '₱5,900/month',
    },
];

export default function StallMap() {
    const [selectedStall, setSelectedStall] = useState<string | null>(null);
    const [zoomLevel, setZoomLevel] = useState(1);
    const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [hasDragged, setHasDragged] = useState(false);
    const mapRef = useRef<HTMLDivElement>(null);

    // ─── SVG Load Handler ───────────────────────────────────────
    const handleSvgLoad = (e: React.SyntheticEvent<HTMLObjectElement>) => {
        const svgDoc = (e.target as HTMLObjectElement).contentDocument;
        if (!svgDoc) return;

        // Add click handlers to all stall elements
        for (let i = 1; i <= 15; i++) {
            const stallElement = svgDoc.querySelector(
                `[data-cell-id="gym_${i}"]`,
            );
            if (stallElement) {
                stallElement.addEventListener('click', (event) => {
                    event.stopPropagation();
                    alert(`Clicked SVG stall: gym_${i}`);
                    setSelectedStall(`gym_${i}`);
                });
                (stallElement as HTMLElement).style.cursor = 'pointer';
            }
        }
    };

    // ─── Stall selection ─────────────────────────────────────
    const handleStallClick = (stallId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        alert(`Clicked stall: ${stallId}`);
        setSelectedStall((prev) => (prev === stallId ? null : stallId));
    };

    const handleSvgClick = (e: React.MouseEvent) => {
        // Get the click coordinates relative to the map
        const mapRect = mapRef.current?.getBoundingClientRect();
        if (!mapRect) return;

        const clickX = e.clientX - mapRect.left;
        const clickY = e.clientY - mapRect.top;

        // Adjust for zoom and pan
        const adjustedX = (clickX - panOffset.x) / zoomLevel;
        const adjustedY = (clickY - panOffset.y) / zoomLevel;

        // Check if click is on any stall (with some tolerance)
        const tolerance = 30; // pixels
        const clickedStall = stalls.find((stall) => {
            const distance = Math.sqrt(
                Math.pow(adjustedX - stall.x, 2) +
                    Math.pow(adjustedY - stall.y, 2),
            );
            return distance <= tolerance;
        });

        if (clickedStall) {
            alert(`Clicked stall: ${clickedStall.id}`);
            setSelectedStall((prev) =>
                prev === clickedStall.id ? null : clickedStall.id,
            );
        }
    };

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

    const handleMouseUp = (e: React.MouseEvent) => {
        setIsDragging(false);

        // Only handle click if we didn't drag
        if (!hasDragged) {
            handleSvgClick(e);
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

                        <div className="relative w-full h-full overflow-hidden">
                            <div
                                className="w-full h-full transition-transform duration-150 ease-out"
                                style={{
                                    transform: `scale(${zoomLevel}) translate(${panOffset.x}px, ${panOffset.y}px)`,
                                    transformOrigin: '0 0',
                                    cursor: 'default',
                                }}
                            >
                                <object
                                    data="/FloorPlanMaps/Public_Gymnasium_Floor_Plan.svg"
                                    type="image/svg+xml"
                                    className="w-full h-full object-contain select-none"
                                    onLoad={handleSvgLoad}
                                />

                                {/* Stall Markers */}
                                {stalls.map((stall) => (
                                    <div
                                        key={stall.id}
                                        className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                                        style={{
                                            left: `${stall.x}px`,
                                            top: `${stall.y}px`,
                                            width: '40px',
                                            height: '40px',
                                            zIndex:
                                                selectedStall === stall.id
                                                    ? 20
                                                    : 10,
                                        }}
                                        onClick={(e) =>
                                            handleStallClick(stall.id, e)
                                        }
                                    >
                                        <div
                                            className={`w-6 h-6 rounded-full border-3 border-white shadow-lg transition-all duration-150 ${
                                                stall.status === 'available'
                                                    ? 'bg-green-500 hover:bg-green-600'
                                                    : 'bg-red-500 hover:bg-red-600'
                                            } ${selectedStall === stall.id ? 'scale-125 ring-2 ring-blue-400' : 'hover:scale-125'}`}
                                        />

                                        {/* Label tooltip on hover */}
                                        <div className="absolute top-8 left-1/2 -translate-x-1/2 bg-gray-900/90 text-white text-xs px-2.5 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                                            {stall.label}
                                        </div>

                                        {/* Popup */}
                                        {selectedStall === stall.id && (
                                            <div
                                                className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 bg-white border border-gray-200 rounded-lg shadow-xl p-4 z-30 w-72 min-w-max"
                                                onClick={(e) =>
                                                    e.stopPropagation()
                                                }
                                            >
                                                <div className="flex justify-between items-start mb-3">
                                                    <h3 className="font-semibold text-gray-900 text-lg">
                                                        {stall.name}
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
                                                    <p className="text-gray-600">
                                                        {stall.category}
                                                    </p>
                                                    <p>
                                                        Vendor:{' '}
                                                        <span className="font-medium">
                                                            {stall.vendor}
                                                        </span>
                                                    </p>
                                                    <p>
                                                        Status:{' '}
                                                        <span
                                                            className={`font-semibold ${
                                                                stall.status ===
                                                                'available'
                                                                    ? 'text-green-600'
                                                                    : 'text-red-600'
                                                            }`}
                                                        >
                                                            {stall.status.toUpperCase()}
                                                        </span>
                                                    </p>
                                                    <p className="font-medium text-lg">
                                                        {stall.price}
                                                    </p>
                                                    <p className="text-gray-600">
                                                        {stall.hours}
                                                    </p>

                                                    <div className="flex items-center pt-2">
                                                        <span className="text-yellow-500 text-lg">
                                                            ★
                                                        </span>
                                                        <span className="ml-1.5 font-medium">
                                                            {stall.rating}
                                                        </span>
                                                        <span className="text-gray-500 ml-1 text-xs">
                                                            ({stall.reviews}{' '}
                                                            reviews)
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
