import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

// Import grouped handlers
import { useBulkActionsHandler } from '../Handler/BulkActionsHandler';
import { useCreateStallHandler } from '../Handler/CreateStallHandler';
import {
    useStallActionsHandler,
    type StallFormData,
} from '../Handler/StallActionsHandler';
import { useUpdateStallHandler } from '../Handler/UpdateStallHandler';
import {
    useSvgInteractionHandler,
    useVisualHandler,
} from '../Handler/VisualHandler';

import type {
    BulkEditFormData,
    ContainerSize,
    MarkerPosition,
    Stall,
} from '../types';

interface UseStallMappingProps {
    initialStalls: Stall[];
    currentEstablishment: string;
}

export const useStallMapping = ({
    initialStalls,
    currentEstablishment,
}: UseStallMappingProps) => {
    // Essential state
    const [selectedStall, setSelectedStall] = useState<string | null>(null);
    const [occupiedStalls, setOccupiedStalls] = useState<string[]>([]);
    const [markerPos, setMarkerPos] = useState<MarkerPosition | null>(null);
    const [currentScale, setCurrentScale] = useState(1);
    const [containerSize, setContainerSize] = useState<ContainerSize>({
        w: 800,
        h: 600,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Bulk edit states
    const [selectedStalls, setSelectedStalls] = useState<Set<string>>(
        new Set(),
    );
    const [isBulkEditModalOpen, setIsBulkEditModalOpen] = useState(false);
    const [bulkFormData, setBulkFormData] = useState<BulkEditFormData>({
        rental_rate: undefined,
        status: 'available',
        establishment: '',
    });
    const [isBulkSubmitting, setIsBulkSubmitting] = useState(false);
    const [bulkSubmitError, setBulkSubmitError] = useState<string | null>(null);
    const [bulkSubmitSuccess, setBulkSubmitSuccess] = useState(false);
    const [isBulkEditMode, setIsBulkEditMode] = useState(false);

    // Drawer & form states
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [isFetchingStall, setIsFetchingStall] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [selectedStallData, setSelectedStallData] = useState<Stall | null>(
        null,
    );
    const [formData, setFormData] = useState<StallFormData>({
        stall_number: '',
        status: 'available',
        rental_rate: 0,
        establishment: '',
        section_id: undefined,
    });

    // Refs
    const mapRef = useRef<HTMLDivElement>(null);
    const svgElementsRef = useRef<Map<string, Element>>(new Map());

    // Dynamic stall map state to handle updates
    const [dynamicStallMap, setDynamicStallMap] = useState<Map<string, Stall>>(
        () => {
            const map = new Map<string, Stall>();
            initialStalls.forEach((stall) => map.set(stall.svg_cell_id, stall));
            return map;
        },
    );

    // Update dynamicStallMap whenever initialStalls changes!
    useEffect(() => {
        const newMap = new Map<string, Stall>();
        initialStalls.forEach((stall) => newMap.set(stall.svg_cell_id, stall));
        setDynamicStallMap(newMap);
    }, [initialStalls]);

    // Computed values
    const stallMap = useMemo(() => {
        // Use dynamic map if it has updates, otherwise use initial data
        return dynamicStallMap;
    }, [dynamicStallMap]);

    const occupiedSet = useMemo(
        () => new Set(occupiedStalls),
        [occupiedStalls],
    );

    // Initialize visual handler
    const visualHandler = useVisualHandler();
    const { getStallStatusPath, applyStallStyling } = visualHandler;

    // Clear selection helper - defined before handlers that use it
    const clearSelection = useCallback(() => {
        setSelectedStall(null);
        setMarkerPos(null);
        setIsDrawerOpen(false);
        setIsEditMode(false);
        setSelectedStallData(null);
        setSubmitError(null);
        setSubmitSuccess(false);
    }, []);

    // Initialize bulk actions handler
    const bulkActionsHandler = useBulkActionsHandler(
        clearSelection,
        setSelectedStalls,
        setBulkSubmitError,
        setBulkSubmitSuccess,
        setIsBulkEditModalOpen,
        setIsBulkEditMode,
        setBulkFormData,
        setIsBulkSubmitting,
        svgElementsRef,
        applyStallStyling,
        getStallStatusPath,
    );
    const {
        isBulkEditModeRef,
        toggleBulkEditMode,
        toggleStallSelection,
        clearBulkSelection,
        handleBulkFormChange,
        handleBulkFormSubmit,
    } = bulkActionsHandler;

    // Initialize stall actions handler
    const stallActionsHandler = useStallActionsHandler(
        stallMap,
        setIsFetchingStall,
        setSubmitError,
        setIsSubmitting,
        setSubmitSuccess,
        currentEstablishment,
        setFormData,
        setSubmitError,
        setSubmitSuccess,
        selectedStallData,
    );
    const { fetchStallData, handleFormChange, getAutoSectionId } =
        stallActionsHandler;

    // Initialize create stall handler
    const createStallHandler = useCreateStallHandler(
        setIsSubmitting,
        setSubmitError,
        setSubmitSuccess,
        setDynamicStallMap,
        svgElementsRef,
        applyStallStyling,
        getStallStatusPath,
        setOccupiedStalls,
    );
    const { createStall } = createStallHandler;

    // Initialize update stall handler
    const updateStallHandler = useUpdateStallHandler(
        stallMap,
        setIsSubmitting,
        setSubmitError,
        setSubmitSuccess,
        setDynamicStallMap,
        svgElementsRef,
        applyStallStyling,
        getStallStatusPath,
        setOccupiedStalls,
    );
    const { updateStall } = updateStallHandler;

    // Initialize SVG interaction handler
    const svgInteractionHandler = useSvgInteractionHandler(
        mapRef,
        svgElementsRef,
        stallMap,
        occupiedSet,
        clearSelection,
        currentEstablishment,
        toggleStallSelection,
        isBulkEditModeRef,
        setMarkerPos,
        setSelectedStall,
        setIsDrawerOpen,
        setSelectedStallData,
        setFormData,
        setIsEditMode,
        getAutoSectionId,
        applyStallStyling,
        getStallStatusPath,
    );
    const { handleSvgLoad } = svgInteractionHandler;

    // Effects - essential ones that can't be moved to handlers
    useEffect(() => {
        const el = mapRef.current;
        if (!el) return;

        const resizeObserver = new ResizeObserver(([entry]) => {
            if (entry) {
                setContainerSize({
                    w: entry.contentRect.width,
                    h: entry.contentRect.height,
                });
            }
        });

        resizeObserver.observe(el);
        return () => resizeObserver.disconnect();
    }, []);

    useEffect(() => {
        const fetchOccupiedStalls = async () => {
            try {
                setIsLoading(true);
                setError(null);
                const response = await fetch('/api/stalls/occupied');
                if (!response.ok) {
                    throw new Error('Failed to fetch occupied stalls');
                }
                const data = await response.json();
                const ids = (
                    Object.values(data) as { svg_cell_id: string }[]
                ).map((s) => s.svg_cell_id);
                setOccupiedStalls(ids);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : 'Unknown error occurred',
                );
                console.error('Error fetching occupied stalls:', err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchOccupiedStalls();
    }, []);

    // Memoize the stall styling logic to prevent unnecessary re-renders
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

    // Memoize bulk edit visual updates
    const updateBulkEditVisuals = useCallback(() => {
        svgElementsRef.current.forEach((el, id) => {
            const rect = el.querySelector('rect');
            if (!rect) return;

            if (isBulkEditModeRef.current && selectedStalls.has(id)) {
                const svgRect = rect as SVGRectElement;
                svgRect.style.setProperty('fill', '#2563eb', 'important');
                svgRect.style.setProperty('stroke', '#1e40af', 'important');
                svgRect.style.strokeWidth = '2';
                svgRect.style.opacity = '1';
                svgRect.style.filter =
                    'drop-shadow(0 0 6px rgba(37, 99, 235, 0.6))';
            } else {
                const svgRect = rect as SVGRectElement;
                svgRect.style.filter = '';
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
                } else {
                    svgRect.style.removeProperty('fill');
                    svgRect.style.removeProperty('stroke');
                    svgRect.style.strokeWidth = '2';
                    svgRect.style.opacity = '1';
                }
            }
        });
    }, [
        selectedStalls,
        stallMap,
        occupiedSet,
        applyStallStyling,
        getStallStatusPath,
        isBulkEditModeRef,
    ]);

    // Apply visual feedback for selected stalls in bulk edit mode
    useEffect(() => {
        updateBulkEditVisuals();
    }, [updateBulkEditVisuals]);

    // Handle form submission
    const handleFormSubmit = useCallback(async () => {
        if (!selectedStall) return;

        try {
            const existingStall = stallMap.get(selectedStall);
            let savedStall: Stall;

            if (existingStall) {
                // Update existing stall
                savedStall = await updateStall(formData, selectedStall);
            } else {
                // Create new stall
                savedStall = await createStall(formData, selectedStall);
            }

            setSelectedStallData(savedStall);

            setTimeout(() => setSubmitSuccess(false), 3000);
        } catch {
            // Error handled in respective handler
        }
    }, [selectedStall, formData, stallMap, updateStall, createStall]);

    return {
        // State
        selectedStall,
        occupiedStalls,
        markerPos,
        currentScale,
        containerSize,
        isLoading,
        error,
        isDrawerOpen,
        isEditMode,
        isFetchingStall,
        isSubmitting,
        submitError,
        submitSuccess,
        selectedStallData,
        formData,
        isBulkEditMode,
        selectedStalls,
        isBulkEditModalOpen,
        bulkFormData,
        isBulkSubmitting,
        bulkSubmitError,
        bulkSubmitSuccess,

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
        getStallStatusPath,
        fetchStallData,
        updateStall,
        handleFormChange,
        handleFormSubmit,
        setIsDrawerOpen,
        setIsEditMode,
        toggleBulkEditMode,
        toggleStallSelection,
        clearBulkSelection,
        handleBulkFormChange,
        handleBulkFormSubmit,
        setIsBulkEditModalOpen,
    };
};
