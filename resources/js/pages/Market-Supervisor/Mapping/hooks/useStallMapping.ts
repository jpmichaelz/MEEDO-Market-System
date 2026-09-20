import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

// Import grouped handlers and types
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
    transformRef?: React.RefObject<any>;
}

export const useStallMapping = ({
    initialStalls,
    currentEstablishment,
    transformRef,
}: UseStallMappingProps) => {
    // Essential state
    const [selectedStall, setSelectedStall] = useState<string | null>(null);
    const [occupiedStalls, setOccupiedStalls] = useState<string[]>(() => {
        return initialStalls
            .filter((s) => s.status === 'occupied' || s.status === 'missed_payments' || s.raw_status === 'occupied')
            .map((s) => s.svg_cell_id);
    });
    const [markerPos, setMarkerPos] = useState<MarkerPosition | null>(null);
    const [containerSize, setContainerSize] = useState<ContainerSize>({
        w: 800,
        h: 600,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Bulk edit & assign states
    const [selectedStalls, setSelectedStalls] = useState<Set<string>>(
        new Set(),
    );
    const [isBulkEditModalOpen, setIsBulkEditModalOpen] = useState(false);
    const [isAssignStallsModalOpen, setIsAssignStallsModalOpen] =
        useState(false);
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
        title: null,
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

    // Update dynamicStallMap & occupiedStalls whenever initialStalls changes
    useEffect(() => {
        const newMap = new Map<string, Stall>();
        const newOccupied: string[] = [];
        initialStalls.forEach((stall) => {
            newMap.set(stall.svg_cell_id, stall);
            if (stall.status === 'occupied' || stall.status === 'missed_payments' || stall.raw_status === 'occupied') {
                newOccupied.push(stall.svg_cell_id);
            }
        });
        setDynamicStallMap(newMap);
        setOccupiedStalls(newOccupied);
    }, [initialStalls]);

    // Computed values
    const stallMap = useMemo(() => {
        return dynamicStallMap;
    }, [dynamicStallMap]);

    const occupiedSet = useMemo(
        () => new Set(occupiedStalls),
        [occupiedStalls],
    );

    // Ref mirrors to prevent stale closure in SVG handlers
    const stallMapRef = useRef<Map<string, Stall>>(stallMap);
    const occupiedSetRef = useRef<Set<string>>(occupiedSet);
    const isDrawerOpenRef = useRef<boolean>(isDrawerOpen);

    useEffect(() => {
        stallMapRef.current = stallMap;
    }, [stallMap]);

    useEffect(() => {
        occupiedSetRef.current = occupiedSet;
    }, [occupiedSet]);

    useEffect(() => {
        isDrawerOpenRef.current = isDrawerOpen;
        const svgDoc = mapRef.current?.querySelector('object')?.contentDocument;
        if (svgDoc?.documentElement) {
            svgDoc.documentElement.style.cursor = isDrawerOpen ? 'default' : 'grab';
        }
    }, [isDrawerOpen, mapRef]);

    // Initialize visual handler
    const visualHandler = useVisualHandler();
    const {
        getStallStatusPath,
        applyStallStyling,
        hoveredCellId,
        setHoveredCellId,
        hoverPosition,
        setHoverPosition,
    } = visualHandler;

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
    const bulkActionsHandler = useBulkActionsHandler({
        actions: {
            clearSelection,
            setSelectedStalls,
            setBulkSubmitError,
            setBulkSubmitSuccess,
            setIsBulkEditModalOpen,
            setIsAssignStallsModalOpen,
            setIsBulkEditMode,
            setBulkFormData,
            setIsBulkSubmitting,
            setDynamicStallMap,
            setOccupiedStalls,
        },
        refs: {
            svgElements: svgElementsRef,
        },
        styling: {
            applyStallStyling,
            getStallStatusPath,
        },
    });
    const {
        isBulkEditModeRef,
        toggleBulkEditMode,
        toggleStallSelection,
        clearBulkSelection,
        handleBulkFormChange,
        handleBulkFormSubmit,
        saveBulkAssignStalls,
    } = bulkActionsHandler;

    // Initialize stall actions handler
    const stallActionsHandler = useStallActionsHandler({
        data: {
            stallMap,
            currentEstablishment,
            selectedStallData,
        },
        actions: {
            setIsFetchingStall,
            setSubmitError,
            setIsSubmitting,
            setSubmitSuccess,
            setFormData,
        },
    });
    const { fetchStallData, handleFormChange, getAutoSectionId } =
        stallActionsHandler;

    // Initialize create stall handler
    const createStallHandler = useCreateStallHandler({
        actions: {
            setIsSubmitting,
            setSubmitError,
            setSubmitSuccess,
            setDynamicStallMap,
            setOccupiedStalls,
        },
        refs: {
            svgElements: svgElementsRef,
        },
        styling: {
            applyStallStyling,
            getStallStatusPath,
        },
    });
    const { createStall } = createStallHandler;

    // Initialize update stall handler
    const updateStallHandler = useUpdateStallHandler({
        data: {
            stallMap,
        },
        actions: {
            setIsSubmitting,
            setSubmitError,
            setSubmitSuccess,
            setDynamicStallMap,
            setOccupiedStalls,
        },
        refs: {
            svgElements: svgElementsRef,
        },
        styling: {
            applyStallStyling,
            getStallStatusPath,
        },
    });
    const { updateStall } = updateStallHandler;

    // Initialize SVG interaction handler using config object & ref mirrors
    const svgInteractionHandler = useSvgInteractionHandler({
        refs: {
            map: mapRef,
            svgElements: svgElementsRef,
            stallMap: stallMapRef,
            occupiedSet: occupiedSetRef,
            isBulkEditMode: isBulkEditModeRef,
            isDrawerOpen: isDrawerOpenRef,
            transformRef,
        },
        data: {
            currentEstablishment,
        },
        actions: {
            clearSelection,
            toggleStallSelection,
            setMarkerPos,
            setSelectedStall,
            setIsDrawerOpen,
            setSelectedStallData,
            setFormData,
            setIsEditMode,
            getAutoSectionId,
            setHoveredCellId,
            setHoverPosition,
        },
        styling: {
            applyStallStyling,
            getStallStatusPath,
        },
    });
    const { handleSvgLoad } = svgInteractionHandler;

    // Resize observer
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

    // Update stall visuals when occupied set or stallMap changes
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
                    stallData.title,
                );
            }
        });
    }, [occupiedSet, stallMap, applyStallStyling, getStallStatusPath]);

    useEffect(() => {
        updateStallVisuals();
    }, [updateStallVisuals]);

    // Bulk edit visual feedback
    const updateBulkEditVisuals = useCallback(() => {
        svgElementsRef.current.forEach((el, id) => {
            const rect = el.querySelector('rect');
            if (!rect) return;

            if (selectedStalls.has(id)) {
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
                        stallData.title,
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
    ]);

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
                savedStall = await updateStall(formData, selectedStall);
            } else {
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
        isAssignStallsModalOpen,
        bulkFormData,
        isBulkSubmitting,
        bulkSubmitError,
        bulkSubmitSuccess,
        hoveredCellId,
        hoverPosition,

        // Refs
        mapRef,
        svgElementsRef,

        // Data
        stallMap,
        occupiedSet,

        // Actions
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
        setIsAssignStallsModalOpen,
        saveBulkAssignStalls,
    };
};
