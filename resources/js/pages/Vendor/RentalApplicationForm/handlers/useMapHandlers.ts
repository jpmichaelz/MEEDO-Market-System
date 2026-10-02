import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import { useLoadingState } from '@/components/hooks';
import type { Stall } from '../types';
import { getStallStatusSvg } from '../types';
import { useHandleStallClick } from './HandleStallClick';
import { useDataFetchHandler, useSvgLoadHandler } from './loadingStateHandler';
import { useVendorVisualHandler } from './VendorVisualHandler';

interface UseMapHandlersProps {
    stalls: Stall[];
    onStallSelect: (stallId: string) => void;
    selectedStall?: string; // Add selected stall from form data
    selectedStalls?: string[];
    onStallsChange?: (stallIds: string[]) => void;
    isMultiSelectMode?: boolean;
    transformRef?: React.RefObject<any>;
}

interface MarkerPosition {
    x: number;
    y: number;
}

import { isStallInList } from './utils';
export { isStallInList };

export function useMapHandlers({
    stalls,
    onStallSelect,
    selectedStall,
    selectedStalls,
    onStallsChange,
    isMultiSelectMode = false,
    transformRef,
}: UseMapHandlersProps) {
    // Essential state
    const [markerPos, setMarkerPos] = useState<MarkerPosition | null>(null);
    const [currentScale, setCurrentScale] = useState(1);
    const [checkingStall, setCheckingStall] = useState<string | null>(null);
    const [occupiedStalls, setOccupiedStalls] = useState<string[]>([]);

    // Drawer state for vendor stall information display
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [selectedStallData, setSelectedStallData] = useState<Stall | null>(
        null,
    );
    const [isDrawerJustOpened, setIsDrawerJustOpened] = useState(false);

    // Add selected stall state for drawer functionality and visual updates
    const [selectedStallId, setSelectedStallId] = useState<string | null>(null);
    const [previousSelectedStallId, setPreviousSelectedStallId] = useState<
        string | null
    >(null);

    // Refs
    const mapRef = useRef<HTMLDivElement>(null);
    const svgElementsRef = useRef<Map<string, Element>>(new Map());
    const isBulkEditModeRef = useRef(false);

    // Initialize loading state handler
    const loadingState = useLoadingState();
    const {
        isFullyLoaded,
        error,
        startDataLoading,
        completeDataLoading,
        completeSvgLoading,
        completeSvgProcessing,
        setError,
    } = loadingState;

    // Filter available stalls
    const availableStalls = useMemo(
        () => stalls.filter((stall) => stall.status === 'available'),
        [stalls],
    );

    // Computed values - EXACT COPY from Market Supervisor
    const stallMap = useMemo(() => {
        const map = new Map<string, Stall>();
        stalls.forEach((stall) => {
            if (stall.svg_cell_id) {
                map.set(stall.svg_cell_id, stall);
                map.set(stall.svg_cell_id.toLowerCase(), stall);
            }
            if (stall.stall_number) {
                map.set(stall.stall_number, stall);
                map.set(stall.stall_number.toLowerCase(), stall);
                map.set(`GYM-${stall.stall_number}`, stall);
                if (stall.stall_number.startsWith('GYM-')) {
                    const rawNum = stall.stall_number.replace('GYM-', '');
                    map.set(rawNum, stall);
                    map.set(rawNum.toLowerCase(), stall);
                }
            }
            if (stall.id) {
                map.set(stall.id.toString(), stall);
            }
        });
        return map;
    }, [stalls]);

    const occupiedSet = useMemo(
        () => new Set(occupiedStalls),
        [occupiedStalls],
    );

    // Initialize visual handler
    const visualHandler = useVendorVisualHandler();
    const {
        getStallStatusPath,
        applyStallStyling,
        applySelectedStallStyling,
        resetStallStyling,
        hoveredCellId,
        setHoveredCellId,
        hoverPosition,
        setHoverPosition,
    } = visualHandler;

    // Hovered stall lookup
    const hoveredStall = useMemo(() => {
        if (!hoveredCellId) return null;
        return stallMap.get(hoveredCellId) || null;
    }, [hoveredCellId, stallMap]);

    // Initialize data fetch handler
    const dataFetchHandler = useDataFetchHandler({
        startDataLoading,
        completeDataLoading,
        setError,
    });
    const { fetchOccupiedStalls } = dataFetchHandler;

    // Update styling for all selected stalls on SVG floorplan
    const updateAllSelectedStallsVisuals = useCallback(
        (selectedList: string[]) => {
            if (!svgElementsRef.current) return;

            svgElementsRef.current.forEach((el, cellId) => {
                if (
                    cellId === '0' ||
                    cellId === '1' ||
                    el.querySelector('[data-cell-id]')
                ) {
                    return;
                }
                const stallData = stallMap.get(cellId);
                const rect = el.querySelector('rect') as SVGRectElement | null;
                if (!rect) return;

                const isSelected = isStallInList(
                    stallData,
                    cellId,
                    selectedList,
                );

                if (isSelected) {
                    applySelectedStallStyling(rect, stallData?.stall_number);
                } else {
                    const isOccupied =
                        occupiedSet.has(cellId) || stallData?.status === 'occupied';
                    const effectiveStatus = isOccupied
                        ? 'occupied'
                        : stallData?.status || 'available';
                    resetStallStyling(
                        rect,
                        effectiveStatus,
                        isOccupied,
                        stallData?.stall_number,
                    );
                }
            });
        },
        [stallMap, occupiedSet, applySelectedStallStyling, resetStallStyling],
    );

    const effectiveSelectedList = useMemo(() => {
        if (selectedStalls && selectedStalls.length > 0) {
            return selectedStalls;
        }
        return selectedStall ? [selectedStall] : [];
    }, [selectedStalls, selectedStall]);

    const selectedStallsRef = useRef<string[]>(effectiveSelectedList);
    useEffect(() => {
        selectedStallsRef.current = effectiveSelectedList;
    }, [effectiveSelectedList]);

    // Update stall selection visuals
    const updateStallSelectionVisuals = useCallback(
        (target: string | string[] | null) => {
            if (Array.isArray(target)) {
                updateAllSelectedStallsVisuals(target);
            } else if (
                target &&
                !effectiveSelectedList.includes(target)
            ) {
                updateAllSelectedStallsVisuals([
                    ...effectiveSelectedList,
                    target,
                ]);
            } else {
                updateAllSelectedStallsVisuals(effectiveSelectedList);
            }
        },
        [effectiveSelectedList, updateAllSelectedStallsVisuals],
    );

    // Get current selected stall ID
    const getSelectedStallId = useCallback(() => {
        return selectedStallId;
    }, [selectedStallId]);

    // Clear selection helper
    const clearSelection = useCallback(() => {
        setMarkerPos(null);
        setCheckingStall(null);
        setIsDrawerOpen(false);
        setSelectedStallData(null);
        // Don't clear selectedStallId here - let the useEffect handle it based on form data
        // This maintains visual selection when drawer is closed

        // Reset visual selection will be handled by the useEffect that syncs with form data
    }, []);

    const toggleStallSelection = useCallback(
        (svgCellId: string) => {
            const stallData = stallMap.get(svgCellId);
            if (!stallData) return;

            if (stallData.status !== 'available') {
                toast.error('Stall Not Available', {
                    description: `Stall ${stallData.stall_number || svgCellId} is currently ${stallData.status}. Only available stalls can be selected.`,
                    duration: 3500,
                });
                return;
            }

            const identifier =
                stallData.stall_number || stallData.svg_cell_id || svgCellId;
            const currentList =
                selectedStalls && selectedStalls.length > 0
                    ? [...selectedStalls]
                    : selectedStall
                      ? [selectedStall]
                      : [];

            const isAlreadySelected = isStallInList(
                stallData,
                svgCellId,
                currentList,
            );

            if (isAlreadySelected) {
                const updatedList = currentList.filter(
                    (id) =>
                        !isStallInList(stallData, id, [
                            identifier,
                            stallData.stall_number || '',
                            stallData.svg_cell_id || '',
                        ]),
                );
                onStallsChange?.(updatedList);
                onStallSelect(updatedList[0] || '');
                updateAllSelectedStallsVisuals(updatedList);
                toast.info(`Stall ${stallData.stall_number} removed from selection`, {
                    duration: 2500,
                });
            } else {
                if (currentList.length >= 3) {
                    toast.warning('Maximum Limit Reached', {
                        description:
                            'You can select up to 3 stalls per application.',
                        duration: 3500,
                    });
                    return;
                }
                const updatedList = [...currentList, identifier];
                onStallsChange?.(updatedList);
                onStallSelect(updatedList[0] || identifier);
                updateAllSelectedStallsVisuals(updatedList);
                toast.success(
                    `Stall ${stallData.stall_number} selected (${updatedList.length}/3)`,
                    { duration: 2500 },
                );
            }
        },
        [
            stallMap,
            selectedStalls,
            selectedStall,
            onStallsChange,
            onStallSelect,
            updateAllSelectedStallsVisuals,
        ],
    );

    // Use the dedicated stall click handler
    const { handleStallClick } = useHandleStallClick({
        stallMap,
        setIsDrawerOpen,
        setSelectedStallData,
        setMarkerPos,
        isBulkEditModeRef,
        toggleStallSelection,
    });

    // Initialize SVG load handler
    const svgLoadHandler = useSvgLoadHandler({
        svgElementsRef,
        stallMap,
        occupiedSet,
        applyStallStyling,
        getStallStatusSvg,
        completeSvgLoading,
        completeSvgProcessing,
        onClickHandler: handleStallClick,
        selectedStallsRef,
        mapRef,
        transformRef,
        setHoveredCellId,
        setHoverPosition,
    });
    const { handleSvgLoad, initSvgInteraction } = svgLoadHandler;

    // Real-time Stall Availability Check
    const checkStallAvailability = useCallback(
        async (stallId: string): Promise<boolean> => {
            try {
                setCheckingStall(stallId);

                // Find the actual stall record to get the correct ID
                const stallRecord = stalls.find(
                    (s) =>
                        s.id.toString() === stallId ||
                        s.name?.includes(stallId) ||
                        s.stall_number === `GYM-${stallId}` ||
                        s.stall_number === stallId,
                );

                if (!stallRecord) {
                    return false;
                }

                const response = await fetch(
                    `/api/stalls/${stallRecord.id}/availability`,
                );

                if (!response.ok) {
                    throw new Error('Failed to check availability');
                }

                const data = await response.json();

                if (data.success && data.available) {
                    return true;
                } else {
                    toast.error('Stall No Longer Available', {
                        description:
                            data.message ||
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
        },
        [stalls],
    );

    // Keep bulk edit mode ref in sync with multi-select state
    useEffect(() => {
        isBulkEditModeRef.current = Boolean(isMultiSelectMode);
    }, [isMultiSelectMode]);

    // Synchronize selected stall(s) state with form data
    useEffect(() => {
        const effectiveList =
            selectedStalls && selectedStalls.length > 0
                ? selectedStalls
                : selectedStall
                  ? [selectedStall]
                  : [];

        updateAllSelectedStallsVisuals(effectiveList);

        if (effectiveList.length > 0) {
            const latestStallId = effectiveList[effectiveList.length - 1];
            setSelectedStallId(latestStallId);

            // Find matching stall record
            const matchedStall = stalls.find(
                (stall) =>
                    stall.stall_number === latestStallId ||
                    stall.svg_cell_id === latestStallId ||
                    stall.id.toString() === latestStallId ||
                    stall.stall_number === `GYM-${latestStallId}` ||
                    `GYM-${stall.stall_number}` === latestStallId,
            );

            let targetSvgCellId = matchedStall?.svg_cell_id || latestStallId;

            if (
                svgElementsRef.current &&
                !svgElementsRef.current.has(targetSvgCellId)
            ) {
                for (const [cellId] of svgElementsRef.current.entries()) {
                    const sData = stallMap.get(cellId);
                    if (
                        cellId === latestStallId ||
                        sData?.stall_number === latestStallId ||
                        sData?.id.toString() === latestStallId
                    ) {
                        targetSvgCellId = cellId;
                        break;
                    }
                }
            }

            if (!isMultiSelectMode) {
                const el = svgElementsRef.current?.get(targetSvgCellId);
                if (el) {
                    const rect = el.querySelector('rect') as SVGRectElement | null;
                    if (rect) {
                        try {
                            const bbox = rect.getBBox();
                            setMarkerPos({
                                x: bbox.x + bbox.width / 2,
                                y: bbox.y,
                            });
                        } catch {
                            // ignore
                        }
                    }
                }
            } else {
                setMarkerPos(null);
            }
        } else {
            setSelectedStallId(null);
            setMarkerPos(null);
        }
    }, [
        selectedStall,
        selectedStalls,
        stalls,
        stallMap,
        updateAllSelectedStallsVisuals,
    ]);

    // Effects
    useEffect(() => {
        const loadOccupiedStalls = async () => {
            try {
                const ids = await fetchOccupiedStalls();
                setOccupiedStalls(ids);
            } catch (err) {
                // Error is already handled by the data fetch handler
                console.error('Failed to load occupied stalls:', err);
            }
        };

        loadOccupiedStalls();
    }, [fetchOccupiedStalls]);

    // Re-color stalls when occupied list or effective selection changes
    useEffect(() => {
        updateAllSelectedStallsVisuals(effectiveSelectedList);
    }, [updateAllSelectedStallsVisuals, effectiveSelectedList, occupiedSet]);

    return {
        // State
        markerPos,
        currentScale,
        isFullyLoaded,
        error,
        checkingStall,
        occupiedStalls,
        availableStalls,
        isDrawerOpen,
        selectedStallData,
        selectedStallId,
        isDrawerJustOpened,
        hoveredCellId,
        hoverPosition,
        hoveredStall,

        // Refs
        mapRef,
        svgElementsRef,

        // Data
        stallMap,
        occupiedSet,

        // Actions
        setCurrentScale,
        setMarkerPos,
        clearSelection,
        handleSvgLoad,
        initSvgInteraction,
        checkStallAvailability,
        getStallStatusPath,
        updateStallSelectionVisuals,
        updateAllSelectedStallsVisuals,
        applySelectedStallStyling,
        resetStallStyling,
        getSelectedStallId,
        setIsDrawerJustOpened,
        setIsDrawerOpen,
        setSelectedStallData,
    };
}
