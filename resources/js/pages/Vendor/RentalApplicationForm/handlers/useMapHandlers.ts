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
}

interface MarkerPosition {
    x: number;
    y: number;
}

export function useMapHandlers({
    stalls,
    onStallSelect,
    selectedStall,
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
    } = visualHandler;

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
            if (previousSelectedStallId) {
                const previousElement = svgElementsRef.current?.get(
                    previousSelectedStallId,
                );
                if (previousElement) {
                    const rect = previousElement.querySelector('rect');
                    if (rect) {
                        const previousStallData = stallMap.get(
                            previousSelectedStallId,
                        );
                        if (previousStallData) {
                            resetStallStyling(
                                rect,
                                previousStallData.status,
                                occupiedSet.has(previousSelectedStallId),
                            );
                        }
                    }
                }
            }

            // Apply selected styling to new selection
            if (newSelectedStallId) {
                const newElement =
                    svgElementsRef.current?.get(newSelectedStallId);
                if (newElement) {
                    const rect = newElement.querySelector('rect');
                    if (rect) {
                        applySelectedStallStyling(rect);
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
            setPreviousSelectedStallId,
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
            // Find the SVG cell ID for the selected stall
            const selectedStallData = stalls.find(
                (stall) => stall.stall_number === selectedStall,
            );
            if (selectedStallData?.svg_cell_id) {
                setSelectedStallId(selectedStallData.svg_cell_id);
                updateStallSelectionVisuals(selectedStallData.svg_cell_id);
            }
        } else {
            // Clear selection if no stall is selected in form
            setSelectedStallId(null);
            updateStallSelectionVisuals(null);
        }
    }, [selectedStall, stalls, updateStallSelectionVisuals]);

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
    }, [occupiedSet, stallMap, applyStallStyling, getStallStatusPath]);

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
    };
}
