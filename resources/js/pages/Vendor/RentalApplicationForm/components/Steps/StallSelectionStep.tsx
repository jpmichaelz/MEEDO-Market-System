import { useInlineSvg } from '@/hooks/useInlineSvg';
import {
    ESTABLISHMENT_MAPS,
    ESTABLISHMENT_SVG_DIMENSIONS,
} from '@/utils/stallStatus';
import axios from 'axios';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
    ReactZoomPanPinchContentRef,
    TransformComponent,
    TransformWrapper,
    useControls,
} from 'react-zoom-pan-pinch';
import { Layers, X } from 'lucide-react';
import { toast } from 'sonner';
import { useMapHandlers } from '../../handlers/useMapHandlers';
import type { Section, Stall } from '../../types';
import EstablishmentFilter from '../map/EstablishmentFilter';
import FloatingMapLegend from '../map/FloatingMapLegend';
import MapMarker from '../map/MapMarker';
import MapTooltip from '../map/MapTooltip';
import StallSearchFilter from '../map/StallSearchFilter';
import ZoomControls from '../map/ZoomControls';
import VendorDrawer from '../VendorDrawer';
import VendorStallDrawer from '../VendorStallDrawer';
import { transformStallData } from './common/utils';

interface StallSelectionStepProps {
    stalls: Stall[];
    sections?: Section[];
    selectedStall: string | undefined;
    selectedStalls?: string[];
    onStallSelect: (stallId: string) => void;
    onStallsChange?: (stallIds: string[]) => void;
    onMapInteraction?: () => void;
    validationError?: string;
}

interface MapContentProps {
    svgContainerRef: React.RefObject<HTMLDivElement | null>;
    svgMarkup: string | null;
    svgLoading: boolean;
    svgNaturalWidth?: number;
    svgNaturalHeight?: number;
    markerPos: { x: number; y: number } | null;
    selectedStall: string | undefined;
    initialScale: number;
    isDrawerOpen: boolean;
    isMultiSelectMode?: boolean;
}

const MapContent: React.FC<MapContentProps> = ({
    svgContainerRef,
    svgMarkup,
    svgLoading,
    svgNaturalWidth,
    svgNaturalHeight,
    markerPos,
    selectedStall,
    initialScale,
    isDrawerOpen,
    isMultiSelectMode = false,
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
                    overflow: 'hidden',
                }}
                contentStyle={{
                    width: svgNaturalWidth ? `${svgNaturalWidth}px` : '100%',
                    height: svgNaturalHeight ? `${svgNaturalHeight}px` : '100%',
                    position: 'relative',
                }}
            >
                {/* Inline SVG floor plan — events live in parent DOM, RZPP pans and pinches natively */}
                <div
                    ref={svgContainerRef}
                    className="select-none"
                    style={{
                        display: 'block',
                        width: svgNaturalWidth
                            ? `${svgNaturalWidth}px`
                            : '100%',
                        height: svgNaturalHeight
                            ? `${svgNaturalHeight}px`
                            : '100%',
                        cursor: isDrawerOpen ? 'default' : 'grab',
                    }}
                    dangerouslySetInnerHTML={
                        svgMarkup ? { __html: svgMarkup } : undefined
                    }
                />

                {/* Loading indicator while SVG text fetches */}
                {svgLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-100/50 dark:bg-gray-900/50 backdrop-blur-xs">
                        <div className="animate-spin rounded-full h-8 w-8 border-3 border-blue-500 border-t-transparent" />
                    </div>
                )}

                {/* Map marker with dynamic zoom counter-scaling (hidden when multi-select is active) */}
                <MapMarker
                    position={markerPos || undefined}
                    isVisible={!isMultiSelectMode && !!selectedStall}
                    initialScale={initialScale}
                />
            </TransformComponent>
        </>
    );
};

const StallSelectionStep: React.FC<StallSelectionStepProps> = ({
    stalls,
    sections: propSections = [],
    selectedStall,
    selectedStalls = [],
    onStallSelect,
    onStallsChange,
    onMapInteraction,
    validationError,
}) => {
    const [selectedEstablishment, setSelectedEstablishment] =
        useState<string>('all');
    const [selectedSectionId, setSelectedSectionId] = useState<number | null>(
        null,
    );
    const [establishments, setEstablishments] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [activeStatusFilter, setActiveStatusFilter] = useState<string | null>(
        null,
    );

    // Multi-select toggle state
    const [isMultiSelectMode, setIsMultiSelectMode] = useState<boolean>(() => {
        return (selectedStalls && selectedStalls.length > 1) || false;
    });

    const toggleMultiSelectMode = () => {
        const next = !isMultiSelectMode;
        setIsMultiSelectMode(next);
        if (next) {
            toast.info('Multi-Select Mode Activated', {
                description:
                    'Tap up to 3 available stalls directly on the map to add or remove them.',
                duration: 3500,
            });
        } else {
            toast.info('Single Select Mode', {
                description: 'Tap a stall to inspect its details.',
                duration: 2500,
            });
        }
    };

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
            if (
                stall.establishment === 'public_market' &&
                stall.section_id &&
                stall.section_name
            ) {
                secMap.set(stall.section_id, stall.section_name);
            }
        });

        return Array.from(secMap.entries()).map(
            ([section_id, section_name]) => ({
                section_id,
                section_name,
            }),
        );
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

    const transformedStalls = useMemo(
        () => transformStallData(filteredStalls),
        [filteredStalls],
    );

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
        initSvgInteraction,
        isFullyLoaded,
        error,
        checkingStall,
        isDrawerOpen,
        setIsDrawerOpen,
        selectedStallData,
        setSelectedStallData,
        clearSelection,
        updateStallSelectionVisuals,
        updateAllSelectedStallsVisuals,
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
        selectedStalls: selectedStalls,
        onStallsChange: onStallsChange,
        isMultiSelectMode: isMultiSelectMode,
        transformRef,
        onStallSelect: (stallId) => {
            onStallSelect(stallId);
            onMapInteraction?.();
        },
    });

    const mapZoomParams = useMemo(() => {
        const effective =
            selectedEstablishment === 'all'
                ? 'public_gymnasium'
                : selectedEstablishment;
        const dims = ESTABLISHMENT_SVG_DIMENSIONS[effective];

        if (!dims) {
            return {
                initialScale: 0.8,
                minScale: 0.2,
                maxScale: 3.5,
                svgNaturalWidth: undefined,
                svgNaturalHeight: undefined,
            };
        }

        const containerW = Math.max(
            360,
            (typeof window !== 'undefined' ? window.innerWidth : 1200) - 16,
        );
        const containerH = Math.max(
            420,
            typeof window !== 'undefined' ? window.innerHeight * 0.65 : 550,
        );

        const scaleToFitW = containerW / dims.width;
        const scaleToFitH = containerH / dims.height;
        const fitScale = Math.min(scaleToFitW, scaleToFitH);

        const initialScale =
            fitScale >= 0.8 ? 1 : parseFloat(fitScale.toFixed(3));
        const minScale = Math.max(
            parseFloat((fitScale * 0.5).toFixed(3)),
            0.05,
        );
        const maxScale = fitScale >= 0.8 ? 3.5 : 3.0;

        return {
            initialScale,
            minScale,
            maxScale,
            svgNaturalWidth: dims.width,
            svgNaturalHeight: dims.height,
        };
    }, [selectedEstablishment]);

    const { svgMarkup, isLoading: svgLoading } = useInlineSvg(currentMapUrl);
    const svgContainerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!svgMarkup || !svgContainerRef.current) return;

        const svgEl = svgContainerRef.current.querySelector('svg');
        if (svgEl) {
            svgEl.style.display = 'block';
            svgEl.style.width = '100%';
            svgEl.style.height = '100%';
            const cleanup = initSvgInteraction(svgEl as SVGSVGElement);
            updateAllSelectedStallsVisuals(
                selectedStalls && selectedStalls.length > 0
                    ? selectedStalls
                    : selectedStall
                      ? [selectedStall]
                      : [],
            );
            return cleanup;
        }
    }, [svgMarkup, initSvgInteraction, updateAllSelectedStallsVisuals]);

    // Find all selected stall objects for quick display & actions
    const selectedStallObjects = useMemo(() => {
        const effectiveList =
            selectedStalls && selectedStalls.length > 0
                ? selectedStalls
                : selectedStall
                  ? [selectedStall]
                  : [];

        return effectiveList
            .map((id) =>
                stalls.find(
                    (s) =>
                        s.stall_number === id ||
                        s.svg_cell_id === id ||
                        s.id.toString() === id ||
                        s.stall_number === `GYM-${id}` ||
                        `GYM-${s.stall_number}` === id,
                ),
            )
            .filter(Boolean) as Stall[];
    }, [selectedStalls, selectedStall, stalls]);

    const totalMonthlyRent = useMemo(() => {
        return selectedStallObjects.reduce(
            (sum, s) => sum + (Number(s.rental_rate) || 0),
            0,
        );
    }, [selectedStallObjects]);

    const currentlySelectedStallObj = useMemo(() => {
        return selectedStallObjects[0] || null;
    }, [selectedStallObjects]);

    const handleRemoveStall = (stallToRemove: Stall) => {
        const identifier =
            stallToRemove.stall_number ||
            stallToRemove.svg_cell_id ||
            stallToRemove.id.toString();

        const currentList =
            selectedStalls && selectedStalls.length > 0
                ? selectedStalls
                : selectedStall
                  ? [selectedStall]
                  : [];

        const updated = currentList.filter(
            (id) =>
                id !== identifier &&
                id !== stallToRemove.stall_number &&
                id !== stallToRemove.svg_cell_id &&
                id !== stallToRemove.id.toString() &&
                id !== `GYM-${stallToRemove.stall_number}`,
        );

        onStallsChange?.(updated);
        onStallSelect(updated[0] || '');
        toast.info(`Stall ${stallToRemove.stall_number} removed`, {
            duration: 2500,
        });
    };

    const handleClearAllStalls = () => {
        onStallsChange?.([]);
        onStallSelect('');
        clearSelection();
        toast.info('All stall selections cleared', { duration: 2500 });
    };

    // Handle search query, status filter, and section filter highlighting on SVG elements (Identical to Market Supervisor Mapping)
    useEffect(() => {
        if (!svgElementsRef.current) return;
        const query = searchQuery.trim().toLowerCase();
        const occupiedSet = new Set(occupiedStalls);

        const isFiltering = Boolean(
            query ||
            activeStatusFilter ||
            (selectedEstablishment === 'public_market' && selectedSectionId),
        );

        svgElementsRef.current.forEach((el, id) => {
            // Guard against parent layer containers
            if (id === '0' || id === '1' || el.querySelector('[data-cell-id]'))
                return;

            const rect = el.querySelector('rect') as SVGRectElement | null;
            if (!rect) return;

            const svgEl = el as SVGElement;
            const stallData = stallMap.get(id);
            const isAssigned = Boolean(stallData && stallData.stall_number);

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

            {/* Flat Full Map Viewport Container - Single Flat Surface */}
            <div
                ref={mapRef}
                className="-mx-2 sm:mx-0 w-auto h-[65vh] sm:h-[68vh] md:h-[72vh] min-h-[440px] sm:min-h-[520px] max-h-[840px] relative overflow-hidden bg-slate-100 dark:bg-gray-950 rounded-none sm:rounded-2xl border-y sm:border border-slate-200/90 dark:border-slate-800 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] transition-all duration-300"
            >
                {/* Stall Selection Error Notification */}
                {validationError && (
                    <div className="absolute top-18 sm:top-16 inset-x-2 sm:inset-x-4 z-40 pointer-events-none flex justify-center animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="pointer-events-auto bg-rose-600/95 dark:bg-rose-700/95 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl border border-rose-400/40 flex items-center gap-2 backdrop-blur-md">
                            <span>⚠️</span>
                            <span>{validationError}</span>
                        </div>
                    </div>
                )}

                {/* Floating Top Controls Overlay (Search + Establishment + Section) */}
                <div className="absolute top-2.5 sm:top-3 inset-x-2 sm:inset-x-4 z-30 pointer-events-none flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
                    {/* Filter & Search Floating Pod */}
                    <div className="pointer-events-auto bg-white/95 dark:bg-gray-900/95 backdrop-blur-md rounded-xl sm:rounded-2xl border border-gray-200/90 dark:border-gray-700/90 p-1.5 flex flex-wrap sm:flex-nowrap items-center gap-1.5 w-full sm:w-auto shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)]">
                        <EstablishmentFilter
                            selectedEstablishment={selectedEstablishment}
                            setSelectedEstablishment={setSelectedEstablishment}
                            availableEstablishments={establishments}
                        />

                        {selectedEstablishment === 'public_market' && (
                            <div className="relative flex-1 sm:flex-none sm:min-w-[130px]">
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
                                    className={`w-full pl-2.5 pr-7 py-1.5 h-10 sm:h-9 text-xs sm:text-sm font-semibold rounded-lg border focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer truncate ${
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
                                <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none text-gray-400">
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

                        <div className="w-full sm:w-auto">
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
                                    if (isMultiSelectMode) {
                                        const currentList =
                                            selectedStalls && selectedStalls.length > 0
                                                ? [...selectedStalls]
                                                : selectedStall
                                                  ? [selectedStall]
                                                  : [];
                                        if (!currentList.includes(identifier)) {
                                            if (currentList.length >= 3) {
                                                toast.warning('Maximum Limit Reached', {
                                                    description:
                                                        'You can select up to 3 stalls per application.',
                                                    duration: 3500,
                                                });
                                                return;
                                            }
                                            const updated = [...currentList, identifier];
                                            onStallsChange?.(updated);
                                            onStallSelect(updated[0] || identifier);
                                            updateAllSelectedStallsVisuals(updated);
                                            toast.success(
                                                `Stall ${stall.stall_number} selected (${updated.length}/3)`,
                                                { duration: 2500 },
                                            );
                                        }
                                    } else {
                                        onStallSelect(identifier);
                                        onStallsChange?.([identifier]);
                                        setSelectedStallData(stall);
                                        setIsDrawerOpen(true);
                                    }
                                    onMapInteraction?.();
                                }}
                                occupiedStalls={occupiedStalls}
                            />
                        </div>

                        {/* Multi-Select Toggle Button */}
                        <button
                            type="button"
                            onClick={toggleMultiSelectMode}
                            className={`px-3 py-1.5 h-10 sm:h-9 text-xs sm:text-sm font-bold rounded-lg border transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-[0.98] ${
                                isMultiSelectMode
                                    ? 'bg-blue-600 border-blue-600 text-white shadow-blue-500/20 shadow-md ring-2 ring-blue-500/30'
                                    : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 dark:hover:bg-gray-700 dark:hover:text-blue-400'
                            }`}
                            title="Toggle multi-stall selection (choose up to 3 stalls)"
                        >
                            <Layers className="w-4 h-4 shrink-0" />
                            <span className="whitespace-nowrap">Multi-Select</span>
                            <span
                                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                                    isMultiSelectMode
                                        ? 'bg-white/25 text-white'
                                        : 'bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300'
                                }`}
                            >
                                {selectedStallObjects.length}/3
                            </span>
                        </button>
                    </div>

                    {/* Selected Stall Pill (Floating Badge) */}
                    {selectedStallObjects.length > 0 && (
                        <div className="pointer-events-auto self-start sm:self-auto bg-white/95 dark:bg-gray-900/95 backdrop-blur-md rounded-xl border border-blue-200/90 dark:border-blue-800/90 px-3 py-1.5 flex items-center gap-2 animate-fadeIn shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)]">
                            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse shrink-0" />
                            <span className="text-xs font-bold text-blue-700 dark:text-blue-300 truncate">
                                {selectedStallObjects.length === 1
                                    ? `Stall ${selectedStallObjects[0].stall_number} Selected`
                                    : `${selectedStallObjects.length}/3 Stalls Selected`}
                            </span>
                            {totalMonthlyRent > 0 && (
                                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 border-l border-gray-200 dark:border-gray-700 pl-2">
                                    ₱{totalMonthlyRent.toLocaleString('en-PH', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2,
                                    })}/mo
                                </span>
                            )}
                        </div>
                    )}
                </div>

                {/* Floating Multi-Select Mode Hint */}
                {isMultiSelectMode && (
                    <div className="absolute top-20 sm:top-16 inset-x-2 sm:inset-x-4 z-20 pointer-events-none flex justify-center animate-in fade-in duration-200">
                        <div className="pointer-events-auto bg-blue-600/95 text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-lg border border-blue-400/40 flex items-center gap-2 backdrop-blur-md">
                            <span>✨ Multi-Select Active: Tap stalls on the map to add or remove ({selectedStallObjects.length}/3)</span>
                        </div>
                    </div>
                )}

                <TransformWrapper
                    ref={transformRef}
                    key={`${currentMapUrl}-${mapZoomParams.initialScale}`}
                    minScale={mapZoomParams.minScale}
                    maxScale={mapZoomParams.maxScale}
                    initialScale={mapZoomParams.initialScale}
                    centerOnInit={true}
                    wheel={{ step: 0.1, disabled: isDrawerOpen }}
                    doubleClick={{ disabled: true }}
                    panning={{
                        velocityDisabled: true,
                        disabled: isDrawerOpen,
                    }}
                    pinch={{ disabled: isDrawerOpen }}
                    alignmentAnimation={{ animationTime: 200 }}
                >
                    <MapContent
                        svgContainerRef={svgContainerRef}
                        svgMarkup={svgMarkup}
                        svgLoading={svgLoading}
                        svgNaturalWidth={mapZoomParams.svgNaturalWidth}
                        svgNaturalHeight={mapZoomParams.svgNaturalHeight}
                        markerPos={markerPos}
                        selectedStall={selectedStall}
                        initialScale={mapZoomParams.initialScale}
                        isDrawerOpen={isDrawerOpen}
                        isMultiSelectMode={isMultiSelectMode}
                    />
                </TransformWrapper>

                {/* Subtle mobile interaction hint */}
                <div className="pointer-events-none absolute bottom-14 inset-x-0 flex justify-center z-20 px-3 sm:hidden">
                    <div className="bg-black/65 dark:bg-gray-900/80 backdrop-blur-md text-white/95 text-[10px] font-medium px-3 py-1 rounded-full border border-white/10 flex items-center gap-1.5">
                        <span>💡</span>
                        <span>
                            Pinch to zoom • Drag to explore • Tap stall to view
                        </span>
                    </div>
                </div>
            </div>

            {/* Selected Stalls Summary Card */}
            {selectedStallObjects.length > 0 && (
                <div className="mt-3 bg-gradient-to-r from-blue-50/90 via-indigo-50/60 to-white dark:from-blue-950/40 dark:via-indigo-950/20 dark:to-gray-900 p-3 sm:p-4 rounded-xl border border-blue-200/80 dark:border-blue-800/60 flex flex-col gap-3 animate-fadeIn shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-blue-100 dark:border-blue-900/60 pb-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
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
                                        {selectedStallObjects.length === 1
                                            ? 'Selected Stall'
                                            : `Selected Stalls (${selectedStallObjects.length}/3)`}
                                    </span>
                                    <span className="px-1.5 py-0.2 text-[10px] font-semibold bg-blue-600 text-white rounded-full">
                                        Ready
                                    </span>
                                </div>
                                <h4 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white truncate">
                                    Total Combined Rent:{' '}
                                    <span className="text-emerald-600 dark:text-emerald-400">
                                        ₱{totalMonthlyRent.toLocaleString('en-PH', {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                        })} / mo
                                    </span>
                                </h4>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-auto w-full sm:w-auto">
                            {selectedStallObjects.length === 1 && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedStallData(selectedStallObjects[0]);
                                        setIsDrawerOpen(true);
                                    }}
                                    className="flex-1 sm:flex-none px-3 py-2 text-xs font-semibold bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-300/80 dark:border-gray-600/80 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 active:scale-[0.98] transition-all cursor-pointer text-center"
                                >
                                    View Stall Details
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={handleClearAllStalls}
                                className="px-2.5 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                                title="Clear selection"
                            >
                                Clear All
                            </button>
                        </div>
                    </div>

                    {/* Individual Selected Stall Chips */}
                    <div className="flex flex-wrap gap-2">
                        {selectedStallObjects.map((stall) => (
                            <div
                                key={stall.id}
                                className="bg-white dark:bg-gray-800/90 border border-blue-200/90 dark:border-blue-800/80 rounded-lg px-2.5 py-1.5 flex items-center gap-2 shadow-xs"
                            >
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                <span className="text-xs font-bold text-gray-800 dark:text-gray-100">
                                    Stall {stall.stall_number}
                                </span>
                                {stall.rental_rate !== undefined && (
                                    <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                                        (₱{stall.rental_rate.toLocaleString()}/mo)
                                    </span>
                                )}
                                <button
                                    type="button"
                                    onClick={() => handleRemoveStall(stall)}
                                    className="text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 rounded p-0.5 transition-colors cursor-pointer ml-1"
                                    title={`Remove Stall ${stall.stall_number}`}
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        ))}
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
                        onStallsChange={onStallsChange}
                        onUpdateStallVisuals={updateStallSelectionVisuals}
                        selectedStall={selectedStall}
                        selectedStalls={selectedStalls}
                        onClose={clearSelection}
                    />
                )}
            </VendorDrawer>
        </>
    );
};

export default StallSelectionStep;
