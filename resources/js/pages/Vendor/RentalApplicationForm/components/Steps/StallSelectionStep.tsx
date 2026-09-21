import { ESTABLISHMENT_MAPS } from '@/utils/stallStatus';
import axios from 'axios';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
    ReactZoomPanPinchContentRef,
    TransformComponent,
    TransformWrapper,
    useControls,
} from 'react-zoom-pan-pinch';
import { useMapHandlers } from '../../handlers/useMapHandlers';
import type { Section, Stall } from '../../types';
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
    sections?: Section[];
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
                <div
                    style={{
                        position: 'relative',
                        display: 'inline-block',
                    }}
                >
                    <object
                        data={currentMapUrl}
                        type="image/svg+xml"
                        className="transition-opacity duration-300 pointer-events-auto"
                        style={{
                            display: 'block',
                            pointerEvents: 'all',
                            width: 'auto',
                            height: 'auto',
                        }}
                        onLoad={handleSvgLoad}
                    />

                    {/* Transparent overlay activated during hold-to-drag so react-zoom-pan-pinch pans natively */}
                    <div
                        data-pan-overlay
                        className="absolute inset-0 z-10"
                        style={{ pointerEvents: 'none' }}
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
    sections: propSections = [],
    selectedStall,
    onStallSelect,
    onMapInteraction,
}) => {
    const [selectedEstablishment, setSelectedEstablishment] =
        useState<string>('all');
    const [selectedSectionId, setSelectedSectionId] = useState<number | null>(null);
    const [establishments, setEstablishments] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [activeStatusFilter, setActiveStatusFilter] = useState<string | null>(
        null,
    );

    // Reset section filter when establishment changes
    useEffect(() => {
        setSelectedSectionId(null);
    }, [selectedEstablishment]);

    // Compute unique sections available for public_market from stalls and passed sections
    const availableSections = useMemo(() => {
        const secMap = new Map<number, string>();
        
        // Add sections passed from backend
        propSections.forEach((sec) => {
            secMap.set(sec.section_id, sec.section_name);
        });

        // Add sections found in stall data
        stalls.forEach((stall: Stall) => {
            if (stall.establishment === 'public_market' && stall.section_id && stall.section_name) {
                secMap.set(stall.section_id, stall.section_name);
            }
        });

        return Array.from(secMap.entries()).map(([section_id, section_name]) => ({
            section_id,
            section_name,
        }));
    }, [stalls, propSections]);

    // Filter stalls by selected establishment and section
    const filteredStalls = useMemo(() => {
        return stalls.filter((stall: Stall) => {
            const matchEst =
                selectedEstablishment === 'all' ||
                stall.establishment === selectedEstablishment;
            const matchSec =
                selectedEstablishment !== 'public_market' ||
                !selectedSectionId ||
                stall.section_id === selectedSectionId;
            return matchEst && matchSec;
        });
    }, [stalls, selectedEstablishment, selectedSectionId]);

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

    const transformRef = useRef<ReactZoomPanPinchContentRef | null>(null);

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
        transformRef,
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

    // Handle search query, status filter, and section filter highlighting on SVG elements (Identical to Market Supervisor Mapping)
    useEffect(() => {
        if (!svgElementsRef.current) return;
        const query = searchQuery.trim().toLowerCase();
        const occupiedSet = new Set(occupiedStalls);

        const isFiltering = Boolean(
            query ||
            activeStatusFilter ||
            (selectedEstablishment === 'public_market' && selectedSectionId)
        );

        svgElementsRef.current.forEach((el, id) => {
            // Guard against parent layer containers
            if (id === '0' || id === '1' || el.querySelector('[data-cell-id]')) return;

            const rect = el.querySelector('rect') as SVGRectElement | null;
            if (!rect) return;

            const svgEl = el as SVGElement;
            const stallData = stallMap.get(id);
            const isAssigned = Boolean(stallData && stallData.stall_number);

            const stallNum = stallData?.stall_number.toLowerCase() || id.toLowerCase();

            const isMatchSearch = !query || stallNum.includes(query);

            const isOccupied =
                occupiedSet.has(id) || stallData?.status === 'occupied';
            const effectiveStatus = isOccupied
                ? 'occupied'
                : stallData?.status || 'available';

            const isMatchStatus =
                !activeStatusFilter || effectiveStatus === activeStatusFilter;

            const isMatchSection =
                selectedEstablishment !== 'public_market' ||
                !selectedSectionId ||
                (isAssigned && stallData?.section_id === selectedSectionId);

            const isMatch = isMatchSearch && isMatchStatus && isMatchSection;

            if (!isFiltering) {
                // Normal state - all stalls visible at standard appearance
                svgEl.style.opacity = '1';
                svgEl.style.filter = '';
                svgEl.style.transition = 'opacity 0.2s ease, filter 0.2s ease';
                rect.style.opacity = '1';
                rect.style.filter = '';
                rect.style.stroke = '#374151';
                rect.style.strokeWidth = '1';
            } else if (isMatch && isAssigned) {
                // Matched stall - clearly highlight it with bright glow and vivid pop!
                svgEl.style.opacity = '1';
                svgEl.style.filter =
                    'drop-shadow(0 0 10px rgba(59, 130, 246, 0.95)) drop-shadow(0 0 4px rgba(255, 255, 255, 0.8)) brightness(1.2) contrast(1.1)';
                svgEl.style.transition = 'opacity 0.2s ease, filter 0.2s ease';
                rect.style.opacity = '1';
                rect.style.stroke = '#3b82f6';
                rect.style.strokeWidth = '2.5px';
                rect.style.filter = '';
            } else {
                // Non-matching stall - clearly darkened without washing out against white floorplan
                svgEl.style.opacity = '0.65';
                svgEl.style.filter =
                    'brightness(0.35) contrast(1.05) grayscale(60%)';
                svgEl.style.transition = 'opacity 0.2s ease, filter 0.2s ease';
                rect.style.opacity = '0.65';
                rect.style.stroke = 'rgba(30, 41, 59, 0.7)';
                rect.style.strokeWidth = '1px';
                rect.style.filter = '';
            }
        });
    }, [
        searchQuery,
        activeStatusFilter,
        selectedEstablishment,
        selectedSectionId,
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
                            {selectedEstablishment === 'public_market' && (
                                <div className="relative w-full sm:w-auto sm:min-w-[140px]">
                                    <select
                                        id="section-filter"
                                        value={selectedSectionId ?? ''}
                                        onChange={(e) =>
                                            setSelectedSectionId(
                                                e.target.value
                                                    ? Number(e.target.value)
                                                    : null,
                                            )
                                        }
                                        className={`w-full pl-2.5 pr-8 py-1.5 h-10 sm:h-9 text-xs sm:text-sm font-semibold rounded-lg border focus:ring-2 focus:ring-blue-500 transition-all shadow-xs cursor-pointer truncate ${
                                            selectedSectionId
                                                ? 'border-blue-500 bg-blue-50 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200 dark:border-blue-400 font-bold ring-2 ring-blue-500/20'
                                                : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200'
                                        }`}
                                        title="Filter by market section"
                                    >
                                        <option value="">All Sections</option>
                                        {availableSections.map((sec) => (
                                            <option
                                                key={sec.section_id}
                                                value={sec.section_id}
                                            >
                                                {sec.section_name}
                                            </option>
                                        ))}
                                    </select>
                                    <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-gray-400 dark:text-gray-400">
                                        <svg
                                            className="w-3.5 h-3.5"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M19 9l-7 7-7-7"
                                            />
                                        </svg>
                                    </div>
                                </div>
                            )}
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
                        ref={transformRef}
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
