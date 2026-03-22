// ========================================
// IMPORTS AND TYPE DEFINITIONS
// ========================================
import { Head, router } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { route } from 'ziggy-js';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

// Stall data structure interface
interface Stall {
    id: number;
    stall_number: string;
    status: string;
    vendor?: string;
    vendor_user_id?: number;
    rental_rate?: number;
    establishment: string;
    gym_id: string;
}

// Component props interface
interface StallMapsProps {
    stalls: Stall[];
}

// ========================================
// MAIN COMPONENT
// ========================================
export default function StallMap({ stalls: initialStalls }: StallMapsProps) {
    console.log(
        'StallMap component mounted with stalls:',
        initialStalls.length,
    );

    // ========================================
    // STATE MANAGEMENT
    // ========================================
    // Selected stall for modal display
    const [selectedStall, setSelectedStall] = useState<string | null>(null);
    // List of currently occupied stall IDs
    const [occupiedStalls, setOccupiedStalls] = useState<string[]>([]);
    // Map zoom level (0.5 to 3.5)
    const [zoomLevel, setZoomLevel] = useState(1);
    // Map pan offset coordinates
    const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
    // Drag state for panning
    const [isDragging, setIsDragging] = useState(false);
    // Starting position for drag calculation
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    // Popup visibility state
    const [showPopup, setShowPopup] = useState<string | null>(null);

    // ========================================
    // REFS AND CACHES
    // ========================================
    // Reference to map container element
    const mapRef = useRef<HTMLDivElement>(null);
    // Cache of SVG elements by gym_id for performance
    const svgElementsRef = useRef<Map<string, Element>>(new Map());
    // Queue of stall updates to batch process
    const updateQueueRef = useRef<Set<string>>(new Set());
    // Flag to prevent concurrent updates
    const isUpdatingRef = useRef(false);

    // ========================================
    // PERFORMANCE OPTIMIZATIONS
    // ========================================

    // Create lookup maps for O(1) access to stall data
    const stallMap = useMemo(() => {
        const map = new Map<string, Stall>();
        initialStalls.forEach((stall) => {
            map.set(stall.gym_id, stall);
        });
        console.log(`Created stall map with ${map.size} entries`);
        return map;
    }, [initialStalls]);

    // Convert occupied stalls array to Set for faster lookups
    const occupiedStallsSet = useMemo(() => {
        return new Set(occupiedStalls);
    }, [occupiedStalls]);

    // Performance monitoring utility
    const logPerformance = useCallback(
        (operation: string, startTime: number) => {
            const duration = performance.now() - startTime;
            if (duration > 16) {
                // Log if > 1 frame (16ms)
                console.warn(`${operation} took ${duration.toFixed(2)}ms`);
            }
        },
        [],
    );

    // ========================================
    // MARKER AND POPUP FUNCTIONS
    // ========================================

    // Handle stall selection - just store the selected ID
    const handleStallSelection = useCallback((gymId: string) => {
        console.log('Setting selected stall to:', gymId);
        setSelectedStall(gymId);
        setShowPopup(gymId);
    }, []);

    // Close popup and clear selection
    const closePopup = useCallback(() => {
        setSelectedStall(null);
        setShowPopup(null);
    }, []);

    // Get color scheme based on stall status
    const getStallColors = (stallStatus: string, isOccupied: boolean) => {
        if (stallStatus === 'occupied' || isOccupied) {
            return { fill: '#dc2626', stroke: '#991b1b', opacity: '0.7' }; // Red
        } else if (stallStatus === 'reserved') {
            return { fill: '#f59e0b', stroke: '#d97706', opacity: '0.8' }; // Orange
        } else if (stallStatus === 'maintenance') {
            return { fill: '#6b7280', stroke: '#374151', opacity: '0.5' }; // Gray
        } else {
            return { fill: '#22c55e', stroke: '#16a34a', opacity: '1' }; // Green
        }
    };

    // Apply visual styling to stall element
    const applyStallStyling = (
        rect: Element,
        colors: { fill: string; stroke: string; opacity: string },
    ) => {
        (rect as HTMLElement).style.setProperty(
            'fill',
            colors.fill,
            'important',
        );
        (rect as HTMLElement).style.setProperty(
            'stroke',
            colors.stroke,
            'important',
        );
        (rect as HTMLElement).style.strokeWidth = '2';
        (rect as HTMLElement).style.opacity = colors.opacity;
    };

    // Batch DOM updates using requestAnimationFrame for performance
    const batchUpdateStalls = useCallback(() => {
        if (isUpdatingRef.current || updateQueueRef.current.size === 0) return;

        isUpdatingRef.current = true;
        const startTime = performance.now();

        requestAnimationFrame(() => {
            const svgObject = mapRef.current?.querySelector('object');
            const svgDoc = svgObject?.contentDocument;
            if (!svgDoc) return;

            const stallsToUpdate = Array.from(updateQueueRef.current);
            updateQueueRef.current.clear();

            stallsToUpdate.forEach((gymId) => {
                const element = svgElementsRef.current.get(gymId);
                if (!element) return;

                const stallData = stallMap.get(gymId);
                const stallStatus = stallData?.status || 'available';
                const isOccupied = occupiedStallsSet.has(gymId);
                const colors = getStallColors(stallStatus, isOccupied);

                const rect = element.querySelector('rect');
                if (rect) {
                    applyStallStyling(rect, colors);
                }
            });

            isUpdatingRef.current = false;
            logPerformance('Batch stall update', startTime);
        });
    }, [stallMap, occupiedStallsSet, logPerformance]);

    // Queue stall updates for batch processing
    const queueStallUpdate = useCallback(
        (gymId: string) => {
            updateQueueRef.current.add(gymId);
            batchUpdateStalls();
        },
        [batchUpdateStalls],
    );

    // ========================================
    // VIEWPORT CULLING AND PERFORMANCE
    // ========================================

    // Calculate which stalls are visible in current viewport
    const getVisibleStalls = useCallback(() => {
        const mapElement = mapRef.current;
        if (!mapElement) return [];

        const rect = mapElement.getBoundingClientRect();
        const viewportBounds = {
            left: -panOffset.x / zoomLevel,
            top: -panOffset.y / zoomLevel,
            right: (-panOffset.x + rect.width) / zoomLevel,
            bottom: (-panOffset.y + rect.height) / zoomLevel,
        };

        const visibleStalls: string[] = [];
        svgElementsRef.current.forEach((element, gymId) => {
            const elementRect = element.getBoundingClientRect();
            const mapRect = mapElement.getBoundingClientRect();

            // Convert element coordinates to map coordinates
            const elementBounds = {
                left:
                    (elementRect.left - mapRect.left - panOffset.x) / zoomLevel,
                top: (elementRect.top - mapRect.top - panOffset.y) / zoomLevel,
                right:
                    (elementRect.right - mapRect.left - panOffset.x) /
                    zoomLevel,
                bottom:
                    (elementRect.bottom - mapRect.top - panOffset.y) /
                    zoomLevel,
            };

            // Check if element is visible in viewport
            if (
                elementBounds.left < viewportBounds.right &&
                elementBounds.right > viewportBounds.left &&
                elementBounds.top < viewportBounds.bottom &&
                elementBounds.bottom > viewportBounds.top
            ) {
                visibleStalls.push(gymId);
            }
        });

        return visibleStalls;
    }, [zoomLevel, panOffset]);

    // Optimized batch update with viewport culling for better performance
    const batchUpdateVisibleStalls = useCallback(() => {
        if (isUpdatingRef.current) return;

        const visibleStalls = getVisibleStalls();
        if (visibleStalls.length === 0) return;

        isUpdatingRef.current = true;
        const startTime = performance.now();

        requestAnimationFrame(() => {
            const svgObject = mapRef.current?.querySelector('object');
            const svgDoc = svgObject?.contentDocument;
            if (!svgDoc) return;

            visibleStalls.forEach((gymId) => {
                const element = svgElementsRef.current.get(gymId);
                if (!element) return;

                const stallData = stallMap.get(gymId);
                const stallStatus = stallData?.status || 'available';
                const isOccupied = occupiedStallsSet.has(gymId);
                const colors = getStallColors(stallStatus, isOccupied);

                const rect = element.querySelector('rect');
                if (rect) {
                    applyStallStyling(rect, colors);
                }
            });

            isUpdatingRef.current = false;
            logPerformance(
                `Batch update ${visibleStalls.length} visible stalls`,
                startTime,
            );
        });
    }, [getVisibleStalls, stallMap, occupiedStallsSet, logPerformance]);

    // ========================================
    // DATA FETCHING AND API CALLS
    // ========================================

    // Fetch occupied stalls from API on component mount
    useEffect(() => {
        const fetchOccupiedStalls = async () => {
            try {
                const response = await fetch('/api/stalls/occupied');
                const data = await response.json();

                // Handle both array and object responses from API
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

    // ========================================
    // SVG HANDLING AND INTERACTIVITY
    // ========================================

    // Initialize SVG when it loads - set up click handlers and cache elements
    const handleSvgLoad = (e: React.SyntheticEvent<HTMLObjectElement>) => {
        console.log('SVG load handler triggered');
        const svgObject = e.target as HTMLObjectElement;
        const svgDoc = svgObject.contentDocument;
        if (!svgDoc) {
            console.error('SVG contentDocument not found');
            return;
        }
        console.log('SVG document loaded successfully');

        // Prevent duplicate initialization
        if (
            (svgDoc as unknown as { _stallMapInitialized?: boolean })
                ._stallMapInitialized
        )
            return;
        (
            svgDoc as unknown as { _stallMapInitialized?: boolean }
        )._stallMapInitialized = true;

        // Add global click listener to SVG document for stall selection
        svgDoc.addEventListener('click', (event) => {
            console.log('SVG Click detected');

            // Prevent event bubbling to pan/zoom handlers
            event.stopPropagation();

            const target = event.target as SVGElement;
            const cellElement = target.closest('[data-cell-id^="gym_"]');

            if (cellElement) {
                const dataCellId = cellElement.getAttribute('data-cell-id');
                console.log('Data cell ID:', dataCellId);

                if (dataCellId) {
                    handleStallSelection(dataCellId);
                }
            } else {
                console.log('No cell element found for click');
            }
        });

        // Initialize stall elements - cache them and set cursor styles
        const gymElements = svgDoc.querySelectorAll('[data-cell-id^="gym_"]');
        console.log(`Processing ${gymElements.length} gym elements`);
        const startTime = performance.now();

        // Clear previous cache
        svgElementsRef.current.clear();

        gymElements.forEach((element) => {
            const dataCellId = element.getAttribute('data-cell-id');
            if (!dataCellId) return;

            // Cache the element for faster access
            svgElementsRef.current.set(dataCellId, element);
            (element as HTMLElement).style.cursor = 'pointer';

            // Add marker container to each stall element
            const existingMarker = element.querySelector('.stall-marker');
            if (existingMarker) {
                existingMarker.remove();
            }

            // Create marker container
            const markerContainer = document.createElement('div');
            markerContainer.className = 'stall-marker';
            markerContainer.style.cssText = `
                position: absolute;
                top: -40px;
                left: 50%;
                transform: translateX(-50%);
                z-index: 10;
                pointer-events: none;
                display: none;
            `;

            // Create marker image
            const markerImg = document.createElement('img');
            markerImg.src = '/Images/map-marker.svg';
            markerImg.alt = 'Stall marker';
            markerImg.style.cssText = `
                width: 32px;
                height: 32px;
                filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.3));
            `;

            markerContainer.appendChild(markerImg);
            element.appendChild(markerContainer);
        });

        // Initial update for all visible stalls
        batchUpdateVisibleStalls();

        logPerformance('SVG initialization', startTime);

        console.log('SVG Interactivity initialized');
    };

    // ========================================
    // EFFECTS AND REACTIVE UPDATES
    // ========================================

    // Update stall highlights when occupied stalls data changes
    useEffect(() => {
        console.log(
            'Occupied stalls changed, queueing updates for',
            occupiedStallsSet.size,
            'stalls',
        );
        const startTime = performance.now();

        // Queue all cached stalls for update
        svgElementsRef.current.forEach((_, gymId) => {
            queueStallUpdate(gymId);
        });

        logPerformance('Occupied stalls update', startTime);
    }, [occupiedStallsSet, queueStallUpdate, logPerformance]);

    // Update stall highlights and markers when selection changes
    useEffect(() => {
        // Hide all markers first
        svgElementsRef.current.forEach((element) => {
            const marker = element.querySelector('.stall-marker');
            if (marker) {
                (marker as HTMLElement).style.display = 'none';
            }
        });

        // Show marker for selected stall
        if (selectedStall) {
            const element = svgElementsRef.current.get(selectedStall);
            const marker = element?.querySelector('.stall-marker');
            if (marker) {
                (marker as HTMLElement).style.display = 'block';
            }
        }
    }, [selectedStall]);

    // ========================================
    // MAP PANNING AND DRAG HANDLING
    // ========================================

    // Handle mouse down to start dragging
    const handleMouseDown = (e: React.MouseEvent) => {
        if (e.button !== 0) return; // Only left click
        e.stopPropagation();

        setIsDragging(true);
        setDragStart({
            x: e.clientX - panOffset.x,
            y: e.clientY - panOffset.y,
        });
    };

    // Handle mouse move during drag
    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;

        const newOffset = {
            x: e.clientX - dragStart.x,
            y: e.clientY - dragStart.y,
        };

        // Check if we actually moved (dragged) with threshold
        const dragDistance = Math.sqrt(
            Math.pow(newOffset.x - panOffset.x, 2) +
                Math.pow(newOffset.y - panOffset.y, 2),
        );

        if (dragDistance > 5) {
            // 5px threshold to prevent accidental drags
            setPanOffset(newOffset);
        }
    };

    // Handle mouse up to stop dragging
    const handleMouseUp = () => {
        setIsDragging(false);
    };

    // Handle mouse leave to stop dragging
    const handleMouseLeave = () => {
        setIsDragging(false);
    };

    // ========================================
    // ZOOM FUNCTIONALITY
    // ========================================

    // Handle mouse wheel zoom
    useEffect(() => {
        const mapElement = mapRef.current;
        if (!mapElement) return;

        const handleWheel = (e: WheelEvent) => {
            e.preventDefault();

            const delta = e.deltaY > 0 ? -0.12 : 0.12;
            setZoomLevel((prev) => {
                const next = prev + delta;
                return Math.max(0.5, Math.min(3.5, next)); // Clamp between 0.5x and 3.5x
            });
        };

        mapElement.addEventListener('wheel', handleWheel, { passive: false });
        return () => mapElement.removeEventListener('wheel', handleWheel);
    }, []);

    // Zoom control button handlers
    const handleZoomIn = () => setZoomLevel((p) => Math.min(p + 0.25, 3.5));
    const handleZoomOut = () => setZoomLevel((p) => Math.max(p - 0.25, 0.5));
    const handleZoomReset = () => {
        setZoomLevel(1);
        setPanOffset({ x: 0, y: 0 });
    };

    // ========================================
    // MAIN RENDER
    // ========================================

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
                    {/* Header Section */}
                    <div className="p-4 border-b border-gray-200">
                        <h1 className="text-2xl font-semibold text-gray-900">
                            Public Gymnasium Floor Plan
                        </h1>
                        <p className="text-sm text-gray-600 mt-1">
                            Interactive stall mapping view — click stalls for
                            details
                        </p>
                    </div>

                    {/* Interactive Map Container */}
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

                        {/* SVG Floor Plan */}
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

                            {/* Popup for selected stall */}
                            {selectedStall &&
                                showPopup &&
                                (() => {
                                    const stall = stallMap.get(selectedStall);
                                    if (!stall) return null;

                                    const element =
                                        svgElementsRef.current.get(
                                            selectedStall,
                                        );
                                    if (!element || !mapRef.current)
                                        return null;

                                    // Get position for popup
                                    const elementRect =
                                        element.getBoundingClientRect();
                                    const mapRect =
                                        mapRef.current.getBoundingClientRect();
                                    const popupX =
                                        (elementRect.left -
                                            mapRect.left +
                                            elementRect.width / 2) *
                                            zoomLevel +
                                        panOffset.x;
                                    const popupY =
                                        (elementRect.top - mapRect.top - 60) *
                                            zoomLevel +
                                        panOffset.y;

                                    return (
                                        <div
                                            className="absolute z-30 pointer-events-none"
                                            style={{
                                                left: `${popupX}px`,
                                                top: `${popupY}px`,
                                                transform: 'translateX(-50%)',
                                            }}
                                        >
                                            <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-3 min-w-[200px] max-w-[250px] pointer-events-auto">
                                                {/* Popup Header */}
                                                <div className="flex items-center justify-between mb-2">
                                                    <h4 className="font-semibold text-gray-900 text-sm">
                                                        Stall{' '}
                                                        {stall.stall_number}
                                                    </h4>
                                                    <button
                                                        onClick={closePopup}
                                                        className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
                                                    >
                                                        <svg
                                                            className="w-4 h-4"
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

                                                {/* Popup Content */}
                                                <div className="space-y-2 text-xs">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-gray-500">
                                                            Status:
                                                        </span>
                                                        <span
                                                            className={`
                                                    inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider
                                                    ${
                                                        stall.status ===
                                                        'available'
                                                            ? 'bg-green-50 text-green-700 border border-green-100'
                                                            : stall.status ===
                                                                'occupied'
                                                              ? 'bg-red-50 text-red-700 border border-red-100'
                                                              : stall.status ===
                                                                  'reserved'
                                                                ? 'bg-amber-50 text-amber-700 border border-amber-100'
                                                                : 'bg-gray-50 text-gray-700 border border-gray-200'
                                                    }
                                                `}
                                                        >
                                                            {stall.status}
                                                        </span>
                                                    </div>

                                                    {stall.rental_rate && (
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-gray-500">
                                                                Rate:
                                                            </span>
                                                            <span className="font-semibold text-gray-900">
                                                                ₱
                                                                {Number(
                                                                    stall.rental_rate,
                                                                ).toLocaleString()}
                                                            </span>
                                                        </div>
                                                    )}

                                                    {stall.vendor && (
                                                        <div className="pt-1 border-t border-gray-100">
                                                            <p className="text-gray-500 mb-1">
                                                                Vendor:
                                                            </p>
                                                            <p className="font-semibold text-gray-900">
                                                                {stall.vendor}
                                                            </p>
                                                        </div>
                                                    )}

                                                    {/* Action Buttons */}
                                                    <div className="flex gap-2 pt-2">
                                                        {stall.vendor &&
                                                            stall.vendor_user_id && (
                                                                <button
                                                                    onClick={() => {
                                                                        router.visit(
                                                                            route(
                                                                                'market-supervisor.manage-vendors.index',
                                                                            ),
                                                                            {
                                                                                data: {
                                                                                    viewVendorId:
                                                                                        stall.vendor_user_id,
                                                                                },
                                                                            },
                                                                        );
                                                                    }}
                                                                    className="flex-1 px-2 py-1.5 bg-blue-600 text-white rounded text-xs font-medium hover:bg-blue-700 transition-colors"
                                                                >
                                                                    Details
                                                                </button>
                                                            )}

                                                        {stall.status ===
                                                            'occupied' &&
                                                            stall.vendor_user_id && (
                                                                <button
                                                                    onClick={() => {
                                                                        router.visit(
                                                                            route(
                                                                                'market-supervisor.payment.index',
                                                                            ),
                                                                            {
                                                                                data: {
                                                                                    viewVendorId:
                                                                                        stall.vendor_user_id,
                                                                                },
                                                                            },
                                                                        );
                                                                    }}
                                                                    className="flex-1 px-2 py-1.5 bg-white text-gray-700 border border-gray-200 rounded text-xs font-medium hover:bg-gray-50 transition-colors"
                                                                >
                                                                    Payment
                                                                </button>
                                                            )}
                                                    </div>
                                                </div>

                                                {/* Popup Arrow */}
                                                <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                                    <div className="w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-white"></div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })()}
                        </div>
                                                                onClick={() => {
                                                                    router.visit(
                                                                        route(
                                                                            'market-supervisor.manage-vendors.index',
                                                                        ),
                                                                        {
                                                                            data: {
                                                                                viewVendorId:
                                                                                    stall.vendor_user_id,
                                                                            },
                                                                        },
                                                                    );
                                                                }}
                                                                className="flex-1 px-2 py-1.5 bg-blue-600 text-white rounded text-xs font-medium hover:bg-blue-700 transition-colors"
                                                            >
                                                                Details
                                                            </button>
                                                        )}

                                                    {stall.status ===
                                                        'occupied' &&
                                                        stall.vendor_user_id && (
                                                            <button
                                                                onClick={() => {
                                                                    router.visit(
                                                                        route(
                                                                            'market-supervisor.payment.index',
                                                                        ),
                                                                        {
                                                                            data: {
                                                                                viewVendorId:
                                                                                    stall.vendor_user_id,
                                                                            },
                                                                        },
                                                                    );
                                                                }}
                                                                className="flex-1 px-2 py-1.5 bg-white text-gray-700 border border-gray-200 rounded text-xs font-medium hover:bg-gray-50 transition-colors"
                                                            >
                                                                Payment
                                                            </button>
                                                        )}
                                                </div>
                                            </div>

                                            {/* Popup Arrow */}
                                            <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                                <div className="w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-white"></div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })()}
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
