import axios from 'axios';
import { ArrowLeft, Layers, X } from 'lucide-react';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactZoomPanPinchContentRef } from 'react-zoom-pan-pinch';
import {
    TransformComponent,
    TransformWrapper,
    useControls,
} from 'react-zoom-pan-pinch';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useInlineSvg } from '@/hooks/useInlineSvg';
import MapLegendPopover from '@/pages/Market-Supervisor/Mapping/components/MapLegendPopover';
import {
    ESTABLISHMENT_MAPS,
    ESTABLISHMENT_SVG_DIMENSIONS,
} from '@/utils/stallStatus';
import { useMapHandlers } from '../../handlers/useMapHandlers';
import type { Section, Stall } from '../../types';
import EstablishmentFilter from '../map/EstablishmentFilter';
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
    onBackToList?: () => void;
    currentStep?: number;
    selectedStallLabel?: string;
    hasSelectedStall?: boolean;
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

const MapContent = memo<MapContentProps>(({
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
                    willChange: 'transform',
                    transform: 'translateZ(0)',
                }}
            >
                {/* Inline SVG floor plan — events live in parent DOM, RZPP pans and pinches natively */}
                <div
                    ref={svgContainerRef}
                    className="select-none [&_svg_*]:[filter:none!important]"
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
});
MapContent.displayName = 'MapContent';

const StallSelectionStep: React.FC<StallSelectionStepProps> = ({
    stalls,
    sections: propSections = [],
    selectedStall,
    selectedStalls = [],
    onStallSelect,
    onStallsChange,
    onMapInteraction,
    validationError,
    onBackToList,
    currentStep = 1,
    selectedStallLabel = '',
    hasSelectedStall = false,
}) => {
    const [selectedEstablishment, setSelectedEstablishment] =
        useState<string>('public_gymnasium');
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
            // When disabling multi-select mode: collapse selection to at most 1 stall
            const currentList =
                selectedStalls && selectedStalls.length > 0
                    ? selectedStalls
                    : selectedStall
                      ? [selectedStall]
                      : [];
            if (currentList.length > 1) {
                const singleSelection = [currentList[0]];
                onStallsChange?.(singleSelection);
                onStallSelect(singleSelection[0] || '');
                updateAllSelectedStallsVisuals(singleSelection);
            }
            toast.info('Single Select Mode', {
                description:
                    'Tap a stall to inspect its details and select one stall.',
                duration: 2500,
            });
        }
    };

    const [prevEst, setPrevEst] = useState(selectedEstablishment);
    if (prevEst !== selectedEstablishment) {
        setPrevEst(selectedEstablishment);
        setSelectedSectionId(null);
    }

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

    // Compute currently displayed establishment
    const displayedEstablishment = selectedEstablishment || 'public_gymnasium';

    // Filter stalls strictly by displayed establishment and active section
    const filteredStalls = useMemo(() => {
        return stalls.filter((stall: Stall) => {
            const matchEst = stall.establishment === displayedEstablishment;
            const matchSec =
                displayedEstablishment !== 'public_market' ||
                !selectedSectionId ||
                stall.section_id === selectedSectionId;
            return matchEst && matchSec;
        });
    }, [stalls, displayedEstablishment, selectedSectionId]);

    // Get current map URL based on selected establishment
    const currentMapUrl = useMemo(() => {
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
                const list = response.data;
                setEstablishments(list);
                if (
                    Array.isArray(list) &&
                    list.length > 0 &&
                    !list.includes(selectedEstablishment)
                ) {
                    setSelectedEstablishment(list[0]);
                }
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
        const effective = selectedEstablishment || 'public_gymnasium';
        const dims =
            ESTABLISHMENT_SVG_DIMENSIONS[effective] ||
            ESTABLISHMENT_SVG_DIMENSIONS.public_gymnasium;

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
            // Unwrap dummy draw.io layer wrappers (data-cell-id="0" and data-cell-id="1")
            ['1', '0'].forEach((layerId) => {
                const layer = svgEl.querySelector(
                    `[data-cell-id="${layerId}"]`,
                );
                if (layer && layer.parentNode) {
                    while (layer.firstChild) {
                        layer.parentNode.insertBefore(layer.firstChild, layer);
                    }
                    layer.remove();
                }
            });

            // Strip any remaining draw.io drop-shadow filters that cause drag lag
            svgEl.querySelectorAll('*').forEach((node) => {
                const el = node as HTMLElement;
                if (
                    el.style?.filter &&
                    el.style.filter.includes('drop-shadow')
                ) {
                    el.style.filter = 'none';
                }
            });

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

    const availableAlternatives = useMemo(() => {
        if (!selectedStallData || selectedStallData.status === 'available') {
            return [];
        }
        return filteredStalls
            .filter(
                (s) =>
                    s.status === 'available' &&
                    s.id !== selectedStallData.id &&
                    (selectedStallData.section_id
                        ? s.section_id === selectedStallData.section_id
                        : true),
            )
            .slice(0, 3);
    }, [filteredStalls, selectedStallData]);

    const handleSelectAlternative = (altStall: Stall) => {
        setSelectedStallData(altStall);
    };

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
                svgEl.style.transition = 'opacity 0.2s ease';
                rect.style.opacity = '1';
                rect.style.filter = '';
                rect.style.stroke = '#374151';
                rect.style.strokeWidth = '1';
            } else if (isMatch && isAssigned) {
                // Matched stall - clearly highlight it with bright outline and subtle single-pass glow
                svgEl.style.opacity = '1';
                svgEl.style.filter = '';
                svgEl.style.transition = 'opacity 0.2s ease';
                rect.style.opacity = '1';
                rect.style.stroke = '#3b82f6';
                rect.style.strokeWidth = '2.5px';
                rect.style.filter = 'drop-shadow(0 0 6px rgba(59, 130, 246, 0.75))';
            } else {
                // Non-matching stall - cleanly dimmed via GPU composite opacity (no multi-pass filter thrashing)
                svgEl.style.opacity = '0.35';
                svgEl.style.filter = '';
                svgEl.style.transition = 'opacity 0.2s ease';
                rect.style.opacity = '0.35';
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

            {/* Flat Full Map Viewport Container - Calm, glare-free canvas surface */}
            <div
                ref={mapRef}
                className="w-full flex-1 h-full min-h-[460px] sm:min-h-[540px] md:min-h-[620px] relative overflow-hidden bg-slate-200/80 dark:bg-[#070A10] rounded-none border-none transition-all duration-300"
            >
                {/* Stall Selection Error Notification */}
                {validationError && (
                    <div className="absolute top-28 sm:top-18 inset-x-2 sm:inset-x-4 z-40 pointer-events-none flex justify-center animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="pointer-events-auto bg-rose-600/95 dark:bg-rose-700/95 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl border border-rose-400/40 flex items-center gap-2 backdrop-blur-md">
                            <span>⚠️</span>
                            <span>{validationError}</span>
                        </div>
                    </div>
                )}

                {/* Unified Floating Top Header Bar HUD */}
                <header className="absolute top-2 sm:top-3 inset-x-2 sm:inset-x-4 z-40 pointer-events-none flex justify-center">
                    <div className="pointer-events-auto w-full max-w-7xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-1.5 sm:p-2 shadow-lg shadow-black/5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
                        {/* Row 1 on Mobile / Left & Filters on Desktop */}
                        <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto">
                            {/* Left: Back to List */}
                            {onBackToList && (
                                <div className="shrink-0 flex items-center">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={onBackToList}
                                        className="h-8.5 px-2 sm:px-3 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer flex items-center gap-1.5 transition-all"
                                        title="Back to List"
                                    >
                                        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
                                        <span className="hidden sm:inline">
                                            Back
                                        </span>
                                    </Button>
                                    <div className="hidden sm:block w-px h-5 bg-slate-200 dark:bg-slate-700 mx-1.5" />
                                </div>
                            )}

                            {/* Establishment Selector */}
                            <EstablishmentFilter
                                selectedEstablishment={selectedEstablishment}
                                setSelectedEstablishment={
                                    setSelectedEstablishment
                                }
                                availableEstablishments={establishments}
                                className="flex-1 sm:flex-none sm:min-w-[150px] md:min-w-[180px]"
                            />

                            {/* Multi-Select Toggle Button (Desktop & Mobile) */}
                            <button
                                type="button"
                                onClick={toggleMultiSelectMode}
                                className={`h-8.5 sm:h-9 px-2.5 sm:px-3 text-xs font-bold rounded-xl border transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs active:scale-[0.98] shrink-0 ${
                                    isMultiSelectMode
                                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 border-blue-600 text-white shadow-blue-500/25 shadow-sm'
                                        : 'border-slate-200/80 dark:border-slate-700/80 bg-slate-100/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 dark:hover:bg-slate-700/80 dark:hover:text-blue-400'
                                }`}
                                title="Toggle multi-stall selection (choose up to 3 stalls)"
                            >
                                <Layers className="w-3.5 h-3.5 shrink-0" />
                                <span className="whitespace-nowrap hidden md:inline">
                                    Multi-Select
                                </span>
                                <span
                                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                                        isMultiSelectMode
                                            ? 'bg-white/25 text-white'
                                            : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                                    }`}
                                >
                                    {selectedStallObjects.length}/3
                                </span>
                            </button>

                            {/* Legend dropdown */}
                            <MapLegendPopover includeSelected />

                            {/* Mobile Step Badge */}
                            <div className="flex sm:hidden items-center shrink-0">
                                <span className="px-2 py-1 rounded-lg text-[10px] font-black bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80">
                                    1/2
                                </span>
                            </div>
                        </div>

                        {/* Row 2 on Mobile (Search & Section) / Middle on Desktop */}
                        <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:flex-1 sm:max-w-md justify-center">
                            {selectedEstablishment === 'public_market' && (
                                <div className="relative shrink-0 w-auto min-w-[100px] sm:min-w-[130px]">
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
                                        className={`w-full pl-2.5 pr-7 py-1.5 h-8.5 sm:h-9 text-xs font-bold rounded-xl border focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer truncate appearance-none ${
                                            selectedSectionId
                                                ? 'border-blue-500 bg-blue-50 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200 dark:border-blue-400 ring-2 ring-blue-500/20'
                                                : 'border-slate-200/80 dark:border-slate-700/80 bg-slate-100/90 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-700/70'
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
                                    <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none text-slate-400">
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

                            <div className="flex-1 sm:flex-initial w-full">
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
                                                selectedStalls &&
                                                selectedStalls.length > 0
                                                    ? [...selectedStalls]
                                                    : selectedStall
                                                      ? [selectedStall]
                                                      : [];
                                            if (
                                                !currentList.includes(
                                                    identifier,
                                                )
                                            ) {
                                                if (currentList.length >= 3) {
                                                    toast.warning(
                                                        'Maximum Limit Reached',
                                                        {
                                                            description:
                                                                'You can select up to 3 stalls per application.',
                                                            duration: 3500,
                                                        },
                                                    );
                                                    return;
                                                }
                                                const updated = [
                                                    ...currentList,
                                                    identifier,
                                                ];
                                                onStallsChange?.(updated);
                                                onStallSelect(
                                                    updated[0] || identifier,
                                                );
                                                updateAllSelectedStallsVisuals(
                                                    updated,
                                                );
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
                                    className="w-full"
                                />
                            </div>
                        </div>

                        {/* Right: Step Indicator & Selected Stall Chip (Desktop/Tablet) */}
                        <div className="hidden sm:flex shrink-0 items-center gap-1.5 sm:gap-2">
                            <div className="hidden md:block w-px h-5 bg-slate-200 dark:bg-slate-700 mx-1" />
                            <div className="flex items-center gap-1 bg-slate-100/90 dark:bg-slate-800/90 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700/80">
                                <div className="px-2 sm:px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xs">
                                    <span className="w-3.5 h-3.5 rounded-full flex items-center justify-center text-[10px] font-black bg-white/25 text-white">
                                        1
                                    </span>
                                    <span className="hidden md:inline">
                                        Choose Stall
                                    </span>
                                    <span className="md:hidden">Stall</span>
                                </div>
                                <div className="px-2 sm:px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 text-slate-400 dark:text-slate-500">
                                    <span className="w-3.5 h-3.5 rounded-full flex items-center justify-center text-[10px] font-black bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
                                        2
                                    </span>
                                    <span className="hidden md:inline">
                                        Details
                                    </span>
                                </div>
                                <div className="px-2 sm:px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 text-slate-400 dark:text-slate-500">
                                    <span className="w-3.5 h-3.5 rounded-full flex items-center justify-center text-[10px] font-black bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
                                        3
                                    </span>
                                    <span className="hidden md:inline">
                                        Review
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Floating Multi-Select Mode Hint */}
                {isMultiSelectMode && (
                    <div className="absolute top-28 sm:top-18 inset-x-2 sm:inset-x-4 z-30 pointer-events-none flex justify-center animate-in fade-in duration-200">
                        <div className="pointer-events-auto bg-blue-600/95 text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-lg border border-blue-400/40 flex items-center gap-2 backdrop-blur-md">
                            <span>
                                ✨ Multi-Select Active: Tap stalls on the map to
                                add or remove ({selectedStallObjects.length}/3)
                            </span>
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
                {selectedStallObjects.length === 0 && (
                    <div className="pointer-events-none absolute bottom-24 inset-x-0 flex justify-center z-20 px-3 sm:hidden">
                        <div className="bg-black/65 dark:bg-gray-900/80 backdrop-blur-md text-white/95 text-[10px] font-medium px-3 py-1 rounded-full border border-white/10 flex items-center gap-1.5">
                            <span>💡</span>
                            <span>
                                Pinch to zoom • Drag to explore • Tap stall to
                                view
                            </span>
                        </div>
                    </div>
                )}

                {/* Selected Stalls Floating Sheet (Floats cleanly over the map above bottom footer) */}
                {selectedStallObjects.length > 0 && (
                    <div className="absolute bottom-20 sm:bottom-20 inset-x-2 sm:inset-x-6 z-30 pointer-events-none flex justify-center animate-in fade-in slide-in-from-bottom-2 duration-200">
                        <div className="pointer-events-auto w-full max-w-xl bg-white/95 dark:bg-[#111622]/95 backdrop-blur-2xl p-2.5 sm:p-3.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 flex flex-col gap-2.5 shadow-xl">
                            <div className="flex items-center justify-between gap-2 sm:gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-2">
                                <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
                                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-blue-500/20">
                                        <svg
                                            className="w-3.5 h-3.5 sm:w-4 sm:h-4"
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
                                    <div className="min-w-0 flex-1">
                                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                                            <span className="hidden sm:inline">
                                                Combined{' '}
                                            </span>
                                            Rent:{' '}
                                            <span className="text-emerald-600 dark:text-emerald-400 font-black">
                                                ₱
                                                {totalMonthlyRent.toLocaleString(
                                                    'en-PH',
                                                    {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    },
                                                )}{' '}
                                                / mo
                                            </span>
                                        </h4>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                                    {selectedStallObjects.length === 1 && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedStallData(
                                                    selectedStallObjects[0],
                                                );
                                                setIsDrawerOpen(true);
                                            }}
                                            className="px-2 sm:px-2.5 py-1 sm:py-1.5 text-[10px] sm:text-[11px] font-bold bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700/80 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 active:scale-[0.98] transition-all cursor-pointer text-center"
                                        >
                                            Details
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={handleClearAllStalls}
                                        className="px-2 sm:px-2 py-1 sm:py-1.5 text-[10px] sm:text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                                        title="Clear selection"
                                    >
                                        Clear
                                    </button>
                                </div>
                            </div>

                            {/* Individual Selected Stall Chips */}
                            <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                                {selectedStallObjects.map((stall) => (
                                    <div
                                        key={stall.id}
                                        className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-lg px-2.5 py-1 flex items-center gap-1.5 shadow-2xs"
                                    >
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                        <span className="text-xs font-black text-slate-800 dark:text-slate-100">
                                            Stall {stall.stall_number}
                                        </span>
                                        {stall.rental_rate !== undefined && (
                                            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                                (₱
                                                {stall.rental_rate.toLocaleString()}
                                                )
                                            </span>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleRemoveStall(stall)
                                            }
                                            className="text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded p-0.5 transition-colors cursor-pointer ml-0.5"
                                            title={`Remove Stall ${stall.stall_number}`}
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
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
                        onStallsChange={onStallsChange}
                        onUpdateStallVisuals={updateStallSelectionVisuals}
                        selectedStall={selectedStall}
                        selectedStalls={selectedStalls}
                        isMultiSelectMode={isMultiSelectMode}
                        onClose={clearSelection}
                        availableAlternatives={availableAlternatives}
                        onSelectAlternative={handleSelectAlternative}
                    />
                )}
            </VendorDrawer>
        </>
    );
};

export default StallSelectionStep;
