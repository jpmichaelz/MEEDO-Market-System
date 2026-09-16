import { ESTABLISHMENT_MAPS } from '@/utils/stallStatus';
import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';
import {
    TransformComponent,
    TransformWrapper,
    useControls,
} from 'react-zoom-pan-pinch';
import { useMapHandlers } from '../../handlers/useMapHandlers';
import type { Stall } from '../../types';
import EstablishmentFilter from '../map/EstablishmentFilter';
import FloatingMapLegend from '../map/FloatingMapLegend';
import MapMarker from '../map/MapMarker';
import MapTooltip from '../map/MapTooltip';
import OccupancySummaryBar from '../map/OccupancySummaryBar';
import StallSearchFilter from '../map/StallSearchFilter';
import ZoomControls from '../map/ZoomControls';
import VendorDrawer from '../VendorDrawer';
import VendorStallDrawer from '../VendorStallDrawer';
import { transformStallData } from './common/utils';

interface StallSelectionStepProps {
    stalls: Stall[];
    selectedStall: string | undefined;
    onStallSelect: (stallId: string) => void;
    onMapInteraction?: () => void;
}

interface MapContentProps {
    stalls: Stall[] | null;
    selectedStall: string | undefined;
    onStallSelect: (stallId: string) => void;
    markerPos: { x: number; y: number } | null;
    handleSvgLoad: (e: React.SyntheticEvent<HTMLObjectElement>) => void;
    checkingStall: boolean;
    currentMapUrl: string;
}

const MapContent: React.FC<MapContentProps> = ({
    selectedStall,
    markerPos,
    handleSvgLoad,
    checkingStall,
    currentMapUrl,
}) => {
    const { zoomIn, zoomOut, resetTransform } = useControls();

    return (
        <>
            <ZoomControls
                zoomIn={zoomIn}
                zoomOut={zoomOut}
                resetTransform={resetTransform}
            />

            {/* Floating Collapsible Legend in Top-Left */}
            <FloatingMapLegend />

            <TransformComponent
                wrapperStyle={{
                    width: '100%',
                    height: '100%',
                }}
                contentStyle={{
                    width: '100%',
                    height: '100%',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                {/* Floor plan container */}
                <div className="relative w-full h-full flex items-center justify-center">
                    <object
                        data={currentMapUrl}
                        type="image/svg+xml"
                        className="max-w-full max-h-full object-contain select-none"
                        style={{
                            pointerEvents: 'all',
                            width: 'auto',
                            height: 'auto',
                        }}
                        onLoad={handleSvgLoad}
                    />
                </div>

                {/* Map marker */}
                <MapMarker
                    position={markerPos || undefined}
                    isVisible={!!selectedStall}
                />
            </TransformComponent>
        </>
    );
};

const StallSelectionStep: React.FC<StallSelectionStepProps> = ({
    stalls,
    selectedStall,
    onStallSelect,
    onMapInteraction,
}) => {
    const [selectedEstablishment, setSelectedEstablishment] =
        useState<string>('all');
    const [establishments, setEstablishments] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [activeStatusFilter, setActiveStatusFilter] = useState<string | null>(
        null,
    );

    // Filter stalls by selected establishment
    const filteredStalls = useMemo(() => {
        if (selectedEstablishment === 'all') {
            return stalls;
        }
        return stalls.filter(
            (stall: Stall) => stall.establishment === selectedEstablishment,
        );
    }, [stalls, selectedEstablishment]);

    // Get current map URL based on selected establishment
    const currentMapUrl = useMemo(() => {
        if (selectedEstablishment === 'all') {
            return ESTABLISHMENT_MAPS.public_gymnasium;
        }
        return (
            ESTABLISHMENT_MAPS[
                selectedEstablishment as keyof typeof ESTABLISHMENT_MAPS
            ] || ESTABLISHMENT_MAPS.public_gymnasium
        );
    }, [selectedEstablishment]);

    const transformedStalls = transformStallData(filteredStalls);

    useEffect(() => {
        axios
            .get('/api/vendor/establishments')
            .then((response) => {
                setEstablishments(response.data);
            })
            .catch((error) => {
                console.error('Failed to load establishments:', error);
            });
    }, []);

    const {
        markerPos,
        handleSvgLoad,
        isFullyLoaded,
        error,
        checkingStall,
        isDrawerOpen,
        setIsDrawerOpen,
        selectedStallData,
        setSelectedStallData,
        clearSelection,
        updateStallSelectionVisuals,
        occupiedStalls,
        hoveredCellId,
        hoverPosition,
        hoveredStall,
        svgElementsRef,
        stallMap,
        mapRef,
    } = useMapHandlers({
        stalls: transformedStalls,
        selectedStall: selectedStall,
        onStallSelect: (stallId) => {
            onStallSelect(stallId);
            onMapInteraction?.();
        },
    });

    // Find the currently selected stall object for quick display & actions
    const currentlySelectedStallObj = useMemo(() => {
        if (!selectedStall) return null;
        return (
            stalls.find(
                (s) =>
                    s.stall_number === selectedStall ||
                    s.svg_cell_id === selectedStall ||
                    s.id.toString() === selectedStall ||
                    s.stall_number === `GYM-${selectedStall}` ||
                    `GYM-${s.stall_number}` === selectedStall,
            ) || null
        );
    }, [selectedStall, stalls]);

    // Handle search query and status filter highlighting on SVG elements
    useMemo(() => {
        if (!svgElementsRef.current) return;
        const query = searchQuery.trim().toLowerCase();
        const occupiedSet = new Set(occupiedStalls);

        svgElementsRef.current.forEach((el, id) => {
            const rect = el.querySelector('rect') as SVGRectElement | null;
            if (!rect) return;

            const stallData = stallMap.get(id);
            const stallNum =
                stallData?.stall_number.toLowerCase() || id.toLowerCase();

            const isMatchSearch = !query || stallNum.includes(query);

            const isOccupied =
                occupiedSet.has(id) || stallData?.status === 'occupied';
            const effectiveStatus = isOccupied
                ? 'occupied'
                : stallData?.status || 'available';

            const isMatchStatus =
                !activeStatusFilter || effectiveStatus === activeStatusFilter;

            if (isMatchSearch && isMatchStatus) {
                rect.style.opacity = '1';
                if (query || activeStatusFilter) {
                    rect.style.filter =
                        'drop-shadow(0 0 6px rgba(59, 130, 246, 0.9))';
                    rect.style.strokeWidth = '2';
                } else {
                    rect.style.filter = '';
                }
            } else {
                rect.style.opacity = '0.25';
                rect.style.filter = '';
            }
        });
    }, [
        searchQuery,
        activeStatusFilter,
        stallMap,
        occupiedStalls,
        svgElementsRef,
    ]);

    return (
        <>
            {/* Hover Tooltip Overlay */}
            <MapTooltip
                hoveredCellId={hoveredCellId}
                position={hoverPosition}
                stall={hoveredStall}
                isOccupied={
                    hoveredCellId
                        ? occupiedStalls.includes(hoveredCellId)
                        : false
                }
            />

            <div className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-sm border border-gray-200/90 dark:border-gray-700/90 overflow-hidden transition-all duration-300">
                {/* Header Toolbar - Mobile optimized */}
                <div className="p-3 sm:p-5 bg-gradient-to-r from-slate-50/90 via-white to-blue-50/30 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 border-b border-gray-200/80 dark:border-gray-700/80">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-4">
                        {/* Title & Info */}
                        <div className="flex items-start gap-2.5 sm:gap-3">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-200/50 dark:border-blue-800/50 shadow-xs">
                                <svg
                                    className="w-4 h-4 sm:w-5 sm:h-5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                    />
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                    />
                                </svg>
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white tracking-tight">
                                        Select Your Stall
                                    </h3>
                                    {currentlySelectedStallObj && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
                                            Stall{' '}
                                            {currentlySelectedStallObj.stall_number ||
                                                selectedStall}{' '}
                                            Selected
                                        </span>
                                    )}
                                </div>
                                <p className="text-[11px] sm:text-xs text-gray-600 dark:text-gray-400 mt-0.5 leading-snug">
                                    Filter by establishment and tap an available
                                    stall on the floor plan
                                </p>
                            </div>
                        </div>

                        {/* Search & Filter Control Bar */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1.5 rounded-xl bg-gray-100/90 dark:bg-gray-900/60 border border-gray-200/80 dark:border-gray-700/80 shadow-xs w-full lg:w-auto">
                            <StallSearchFilter
                                searchQuery={searchQuery}
                                setSearchQuery={setSearchQuery}
                                stalls={filteredStalls}
                                selectedStall={selectedStall}
                                onSelectStall={(stall) => {
                                    const identifier =
                                        stall.stall_number ||
                                        stall.svg_cell_id ||
                                        stall.id.toString();
                                    onStallSelect(identifier);
                                    onMapInteraction?.();
                                    setSelectedStallData(stall);
                                    setIsDrawerOpen(true);
                                }}
                                occupiedStalls={occupiedStalls}
                            />
                            <EstablishmentFilter
                                selectedEstablishment={selectedEstablishment}
                                setSelectedEstablishment={
                                    setSelectedEstablishment
                                }
                                availableEstablishments={establishments}
                            />
                        </div>
                    </div>
                </div>

                {/* Occupancy KPI Summary Bar */}
                <div className="px-3 sm:px-4 pt-2.5 sm:pt-3">
                    <OccupancySummaryBar
                        stalls={transformedStalls}
                        occupiedStalls={occupiedStalls}
                        activeStatusFilter={activeStatusFilter}
                        setActiveStatusFilter={setActiveStatusFilter}
                    />
                </div>

                {/* Map Viewport Container */}
                <div
                    ref={mapRef}
                    className="h-[52vh] sm:h-[58vh] md:h-[62vh] min-h-[340px] sm:min-h-[460px] max-h-[720px] p-1.5 sm:p-2 relative overflow-hidden bg-slate-100 dark:bg-gray-900/90 rounded-b-xl border-t border-gray-200/70 dark:border-gray-800/70"
                >
                    <TransformWrapper
                        key={currentMapUrl}
                        minScale={0.3}
                        maxScale={3.5}
                        initialScale={0.8}
                        centerOnInit={true}
                        wheel={{ step: 0.12 }}
                        doubleClick={{ disabled: true }}
                        panning={{ velocityDisabled: true }}
                    >
                        <MapContent
                            stalls={transformedStalls}
                            selectedStall={selectedStall}
                            onStallSelect={onStallSelect}
                            markerPos={markerPos}
                            handleSvgLoad={handleSvgLoad}
                            checkingStall={!!checkingStall}
                            currentMapUrl={currentMapUrl}
                        />
                    </TransformWrapper>

                    {/* Subtle mobile interaction hint */}
                    <div className="pointer-events-none absolute bottom-2.5 inset-x-0 flex justify-center z-20 px-3 sm:hidden">
                        <div className="bg-black/65 dark:bg-gray-900/80 backdrop-blur-md text-white/95 text-[10px] font-medium px-3 py-1 rounded-full shadow-md border border-white/10 flex items-center gap-1.5">
                            <span>💡</span>
                            <span>Pinch to zoom • Tap stall to view</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Selected Stall Summary Card - Mobile & Tablet feedback */}
            {currentlySelectedStallObj && (
                <div className="mt-3 bg-gradient-to-r from-blue-50/90 via-indigo-50/60 to-white dark:from-blue-950/40 dark:via-indigo-950/20 dark:to-gray-900 p-3 sm:p-4 rounded-xl border border-blue-200/80 dark:border-blue-800/60 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fadeIn">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                            <svg
                                className="w-5 h-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2.5}
                                    d="M5 13l4 4L19 7"
                                />
                            </svg>
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                    Selected Stall
                                </span>
                                <span className="px-1.5 py-0.2 text-[10px] font-semibold bg-blue-600 text-white rounded-full">
                                    Ready
                                </span>
                            </div>
                            <h4 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white truncate">
                                Stall{' '}
                                {currentlySelectedStallObj.stall_number ||
                                    selectedStall}
                                {currentlySelectedStallObj.rental_rate !==
                                    undefined && (
                                    <span className="ml-2 text-xs sm:text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                                        (₱
                                        {currentlySelectedStallObj.rental_rate?.toLocaleString()}
                                        /mo)
                                    </span>
                                )}
                            </h4>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto w-full sm:w-auto">
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedStallData(currentlySelectedStallObj);
                                setIsDrawerOpen(true);
                            }}
                            className="flex-1 sm:flex-none px-3 py-2 text-xs font-semibold bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-300/80 dark:border-gray-600/80 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 active:scale-[0.98] transition-all cursor-pointer text-center"
                        >
                            View Stall Details
                        </button>
                        <button
                            type="button"
                            onClick={clearSelection}
                            className="px-2.5 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                            title="Deselect stall"
                        >
                            Change
                        </button>
                    </div>
                </div>
            )}

            {/* Vendor Stall Drawer */}
            <VendorDrawer isOpen={isDrawerOpen} onClose={clearSelection}>
                {selectedStallData && (
                    <VendorStallDrawer
                        stall={selectedStallData}
                        currentEstablishment={selectedEstablishment}
                        onStallSelect={(stallId) => {
                            onStallSelect(stallId);
                            onMapInteraction?.();
                        }}
                        onUpdateStallVisuals={updateStallSelectionVisuals}
                        selectedStall={selectedStall}
                        onClose={clearSelection}
                    />
                )}
            </VendorDrawer>
        </>
    );
};

export default StallSelectionStep;
