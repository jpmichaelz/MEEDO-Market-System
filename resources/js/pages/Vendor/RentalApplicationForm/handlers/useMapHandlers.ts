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
    transformRef?: React.RefObject<any>;
}

interface MarkerPosition {
    x: number;
    y: number;
}

export function useMapHandlers({
    stalls,
    onStallSelect,
    selectedStall,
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

    // Update stall selection visuals
    const updateStallSelectionVisuals = useCallback(
        (newSelectedStallId: string | null) => {
            // Reset previous selection to original status
            if (
                previousSelectedStallId &&
                previousSelectedStallId !== newSelectedStallId
            ) {
                let previousElement =
                    svgElementsRef.current?.get(previousSelectedStallId);
                if (!previousElement) {
                    for (const [cellId, el] of svgElementsRef.current?.entries() || []) {
                        const sData = stallMap.get(cellId);
                        if (
                            cellId === previousSelectedStallId ||
                            sData?.stall_number === previousSelectedStallId
                        ) {
                            previousElement = el;
                            break;
                        }
                    }
                }

                if (previousElement) {
                    const rect = previousElement.querySelector('rect');
                    if (rect) {
                        const previousStallData = Array.from(
                            stallMap.values(),
                        ).find(
                            (s) =>
                                s.svg_cell_id === previousSelectedStallId ||
                                s.stall_number === previousSelectedStallId,
                        );
                        if (previousStallData) {
                            resetStallStyling(
                                rect,
                                previousStallData.status,
                                occupiedSet.has(
                                    previousStallData.svg_cell_id ||
                                        previousSelectedStallId,
                                ),
                                previousStallData.stall_number,
                            );
                        }
                    }
                }
            }

            // Apply selected styling to new selection
            if (newSelectedStallId) {
                let newElement =
                    svgElementsRef.current?.get(newSelectedStallId);
                if (!newElement) {
                    for (const [cellId, el] of svgElementsRef.current?.entries() || []) {
                        const sData = stallMap.get(cellId);
                        if (
                            cellId === newSelectedStallId ||
                            sData?.stall_number === newSelectedStallId ||
                            sData?.id.toString() === newSelectedStallId
                        ) {
                            newElement = el;
                            break;
                        }
                    }
                }

                if (newElement) {
                    const rect = newElement.querySelector('rect');
                    if (rect) {
                        const stallData = Array.from(stallMap.values()).find(
                            (s) =>
                                s.svg_cell_id === newSelectedStallId ||
                                s.stall_number === newSelectedStallId,
                        );
                        applySelectedStallStyling(rect, stallData?.stall_number);
                    }
                }
            }

            // Update previous selection tracker
            setPreviousSelectedStallId(newSelectedStallId);
        },
        [
            previousSelectedStallId,
            stallMap,
            occupiedSet,
            resetStallStyling,
            applySelectedStallStyling,
        ],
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
            // Vendor mode doesn't support bulk selection, so just select the stall
            onStallSelect(svgCellId);
        },
        [onStallSelect],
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
        mapRef,
        transformRef,
        setHoveredCellId,
        setHoverPosition,
    });
    const { handleSvgLoad } = svgLoadHandler;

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

    // Synchronize selected stall state with form data
    useEffect(() => {
        if (selectedStall) {
            // Find the matching stall record by stall_number, svg_cell_id, or id
            const matchedStall = stalls.find(
                (stall) =>
                    stall.stall_number === selectedStall ||
                    stall.svg_cell_id === selectedStall ||
                    stall.id.toString() === selectedStall ||
                    stall.stall_number === `GYM-${selectedStall}` ||
                    `GYM-${stall.stall_number}` === selectedStall,
            );

            // Determine the target SVG cell ID
            let targetSvgCellId = matchedStall?.svg_cell_id || selectedStall;

            // If targetSvgCellId is not directly in svgElementsRef, search entries
            if (
                svgElementsRef.current &&
                !svgElementsRef.current.has(targetSvgCellId)
            ) {
                for (const [cellId] of svgElementsRef.current.entries()) {
                    const sData = stallMap.get(cellId);
                    if (
                        cellId === selectedStall ||
                        sData?.stall_number === selectedStall ||
                        sData?.id.toString() === selectedStall
                    ) {
                        targetSvgCellId = cellId;
                        break;
                    }
                }
            }

            setSelectedStallId(targetSvgCellId);
            updateStallSelectionVisuals(targetSvgCellId);
        } else {
            // Clear selection if no stall is selected in form
            setSelectedStallId(null);
            updateStallSelectionVisuals(null);
        }
    }, [selectedStall, stalls, stallMap, updateStallSelectionVisuals]);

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

    // Memoize the stall styling logic
    const updateStallVisuals = useCallback(() => {
        svgElementsRef.current.forEach((el, id) => {
            const rect = el.querySelector('rect');
            if (!rect) return;
            const stallData = stallMap.get(id);

            const isSelected =
                selectedStallId &&
                (id === selectedStallId ||
                    stallData?.stall_number === selectedStallId ||
                    stallData?.svg_cell_id === selectedStallId);

            if (isSelected) {
                applySelectedStallStyling(rect, stallData?.stall_number);
                return;
            }

            if (stallData) {
                applyStallStyling(
                    rect,
                    getStallStatusPath(
                        stallData.status ?? 'available',
                        occupiedSet.has(id),
                    ),
                    stallData.stall_number,
                );
            }
        });
    }, [
        occupiedSet,
        stallMap,
        applyStallStyling,
        getStallStatusPath,
        selectedStallId,
        applySelectedStallStyling,
    ]);

    // Re-color stalls when occupied list changes
    useEffect(() => {
        updateStallVisuals();
    }, [updateStallVisuals]);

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
        clearSelection,
        handleSvgLoad,
        checkStallAvailability,
        getStallStatusPath,
        updateStallSelectionVisuals,
        applySelectedStallStyling,
        resetStallStyling,
        getSelectedStallId,
        setIsDrawerJustOpened,
        setIsDrawerOpen,
        setSelectedStallData,
    };
}
