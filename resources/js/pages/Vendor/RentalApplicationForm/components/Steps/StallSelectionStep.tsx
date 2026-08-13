import { LoadingAndErrorState } from '@/components/ui/loading';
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

                {/* Checking indicator */}
                {checkingStall && (
                    <div className="absolute top-4 right-4 bg-blue-50 dark:bg-blue-950/80 border border-blue-200 dark:border-blue-800 rounded-lg p-3 z-40 shadow-md">
                        <div className="flex items-center gap-2">
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent"></div>
                            <span className="text-sm text-blue-700 dark:text-blue-300 font-medium">
                                Checking availability...
                            </span>
                        </div>
                    </div>
                )}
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
        <LoadingAndErrorState
            isLoading={!isFullyLoaded}
            error={error}
            loadingMessage="Loading stall data..."
            className="min-h-[500px] bg-gray-50 dark:bg-gray-900 rounded-xl p-4 transition-colors duration-300"
        >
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

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300">
                {/* Header Toolbar */}
                <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-50/80 via-white to-blue-50/20 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 border-b border-gray-200/80 dark:border-gray-700/80">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        {/* Title & Info */}
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-200/50 dark:border-blue-800/50 shadow-xs">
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
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">
                                        Select Your Stall
                                    </h3>
                                </div>
                                <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                                    Filter by establishment and click an
                                    available stall on the interactive floor
                                    plan
                                </p>
                            </div>
                        </div>

                        {/* Search & Filter Control Bar */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 bg-gray-100/80 dark:bg-gray-900/60 p-1.5 rounded-xl border border-gray-200/80 dark:border-gray-700/80 shadow-xs">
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
                <div className="px-4 pt-3">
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
                    className="h-[55vh] min-h-[400px] max-h-[700px] p-2 relative overflow-hidden bg-slate-100 dark:bg-gray-900/90 rounded-b-xl"
                >
                    <TransformWrapper
                        minScale={0.3}
                        maxScale={3.5}
                        initialScale={0.8}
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
                </div>
            </div>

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
        </LoadingAndErrorState>
    );
};

export default StallSelectionStep;
